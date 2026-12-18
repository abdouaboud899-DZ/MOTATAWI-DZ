import { useEffect, useState } from "react";
import { supabase } from "./supabase";

const INITIAL_FORM = {
  title: "",
  description: "",
  wilaya: "أولاد جلال",
  activity_date: "",
};

export default function AssociationDashboard({ currentUser }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [myOpportunities, setMyOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [volunteersMap, setVolunteersMap] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    if (currentUser?.id) {
      loadDashboardData(currentUser.id);
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  async function loadDashboardData(userId) {
    setLoading(true);

    const { data: opps, error: oppErr } = await supabase
      .from("opportunities")
      .select("id, association_id, title, description, wilaya, activity_date, status, created_at")
      .eq("association_id", userId)
      .order("created_at", { ascending: false });

    if (oppErr) {
      setStatusMsg({ type: "error", text: "خطأ في جلب فرص الجمعية: " + oppErr.message });
      setLoading(false);
      return;
    }

    const list = opps || [];
    setMyOpportunities(list);

    if (list.length > 0) {
      const oppIds = list.map((o) => o.id);
      const { data: apps, error: appErr } = await supabase
        .from("applications")
        .select("id, opportunity_id, volunteer_id, status, created_at")
        .in("opportunity_id", oppIds)
        .order("created_at", { ascending: false });

      if (!appErr) {
        const appList = apps || [];
        setApplications(appList);

        const volIds = [...new Set(appList.map((a) => a.volunteer_id).filter(Boolean))];
        if (volIds.length > 0) {
          const { data: vols } = await supabase
            .from("public_profiles")
            .select("id, full_name, wilaya, municipality")
            .in("id", volIds);

          const map = {};
          for (const v of vols || []) map[v.id] = v;
          setVolunteersMap(map);
        }
      }
    } else {
      setApplications([]);
    }

    setLoading(false);
  }

  async function handleCreateOpportunity(e) {
    e.preventDefault();
    if (!currentUser?.id) return;

    setSubmitting(true);
    setStatusMsg(null);

    const payload = {
      association_id: currentUser.id,
      title: form.title.trim(),
      description: form.description.trim(),
      wilaya: form.wilaya.trim(),
      activity_date: form.activity_date || null,
      status: "open",
    };

    const { error } = await supabase.from("opportunities").insert([payload]);

    if (error) {
      setStatusMsg({ type: "error", text: "تعذر نشر الفرصة: " + error.message });
    } else {
      setStatusMsg({ type: "success", text: "تم نشر الفرصة التطوعية بنجاح." });
      setForm((prev) => ({
        ...INITIAL_FORM,
        wilaya: prev.wilaya,
      }));
      await loadDashboardData(currentUser.id);
    }

    setSubmitting(false);
  }

  async function handleToggleStatus(opp) {
    const nextStatus = opp.status === "open" ? "closed" : "open";
    const { error } = await supabase
      .from("opportunities")
      .update({ status: nextStatus })
      .eq("id", opp.id);

    if (!error && currentUser?.id) {
      await loadDashboardData(currentUser.id);
    }
  }

  async function handleDeleteOpportunity(id) {
    const { error } = await supabase.from("opportunities").delete().eq("id", id);
    if (!error && currentUser?.id) {
      await loadDashboardData(currentUser.id);
    }
  }

  async function handleApplicationDecision(appId, decision) {
    const { error } = await supabase
      .from("applications")
      .update({ status: decision })
      .eq("id", appId);

    if (!error && currentUser?.id) {
      await loadDashboardData(currentUser.id);
    }
  }

  if (!currentUser) {
    return (
      <section dir="rtl" className="assoc-dashboard">
        <p>يرجى تسجيل الدخول بحساب جمعية للوصول إلى لوحة التحكم.</p>
      </section>
    );
  }

  const oppMap = Object.fromEntries(myOpportunities.map((o) => [o.id, o.title]));

  return (
    <section dir="rtl" className="assoc-dashboard">
      <h2>لوحة تحكم الجمعية</h2>

      {statusMsg && (
        <div className={`alert alert-${statusMsg.type}`}>{statusMsg.text}</div>
      )}

      <form onSubmit={handleCreateOpportunity} className="create-opp-form">
        <h3>إضافة فرصة تطوعية جديدة</h3>
        <input
          type="text"
          required
          placeholder="عنوان الفرصة (مثال: حملة تشجير بسيدي خالد)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          required
          rows={3}
          placeholder="تفاصيل المبادرة والمهام المطلوبة..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <div className="form-row">
          <input
            type="text"
            required
            placeholder="الولاية"
            value={form.wilaya}
            onChange={(e) => setForm({ ...form, wilaya: e.target.value })}
          />
          <input
            type="date"
            value={form.activity_date}
            onChange={(e) => setForm({ ...form, activity_date: e.target.value })}
          />
        </div>
        <button type="submit" disabled={submitting}>
          {submitting ? "جاري النشر..." : "نشر الفرصة"}
        </button>
      </form>

      {loading ? (
        <p>جاري تحميل بيانات الجمعية...</p>
      ) : (
        <>
          <div className="my-opps-section">
            <h3>فرص الجمعية ({myOpportunities.length})</h3>
            {myOpportunities.map((opp) => (
              <div key={opp.id} className="opp-manage-row">
                <div>
                  <strong>{opp.title}</strong> — <span>{opp.wilaya}</span>
                  {opp.activity_date ? ` — ${opp.activity_date}` : ""} (
                  <span>{opp.status === "open" ? "مفتوحة" : "مغلقة"}</span>)
                </div>
                <div className="row-actions">
                  <button type="button" onClick={() => handleToggleStatus(opp)}>
                    {opp.status === "open" ? "إغلاق" : "إعادة فتح"}
                  </button>
                  <button type="button" onClick={() => handleDeleteOpportunity(opp.id)}>
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="applications-section">
            <h3>طلبات المتطوعين ({applications.length})</h3>
            {applications.length === 0 ? (
              <p>لا توجد طلبات تقديم حتى الآن.</p>
            ) : (
              applications.map((app) => {
                const vol = volunteersMap[app.volunteer_id];
                return (
                  <div key={app.id} className="application-row">
                    <div>
                      <strong>{vol?.full_name || "متطوع"}</strong>
                      {vol?.wilaya ? ` (${vol.wilaya})` : ""} — فرصة:{" "}
                      <span>{oppMap[app.opportunity_id] || "فرصة تطوعية"}</span> — الحالة:{" "}
                      <strong>{app.status}</strong>
                    </div>
                    <div className="row-actions">
                      <button
                        type="button"
                        onClick={() => handleApplicationDecision(app.id, "accepted")}
                      >
                        قبول
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplicationDecision(app.id, "rejected")}
                      >
                        رفض
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </section>
  );
}