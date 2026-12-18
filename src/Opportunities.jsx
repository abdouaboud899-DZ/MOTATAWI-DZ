import { useEffect, useState } from "react";
import { supabase } from "./supabase";

const WILAYAS = [
  "الكل",
  "أولاد جلال",
  "الجزائر",
  "وهران",
  "قسنطينة",
  "سطيف",
  "بسكرة",
  "ورقلة",
  "تلمسان",
];

export default function Opportunities({ currentUser }) {
  const [opportunities, setOpportunities] = useState([]);
  const [associationsMap, setAssociationsMap] = useState({});
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedWilaya, setSelectedWilaya] = useState("الكل");
  const [applyingId, setApplyingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchOpportunities();
    if (currentUser?.id) {
      fetchUserApplications(currentUser.id);
    }
  }, [currentUser]);

  async function fetchOpportunities() {
    setLoading(true);
    const { data, error } = await supabase
      .from("opportunities")
      .select("id, association_id, title, description, wilaya, activity_date, status, created_at")
      .eq("status", "open")
      .order("created_at", { ascending: false });

    if (error) {
      setFeedback({ type: "error", text: "تعذر تحميل الفرص التطوعية: " + error.message });
      setLoading(false);
      return;
    }

    const list = data || [];
    setOpportunities(list);

    const assocIds = [...new Set(list.map((o) => o.association_id).filter(Boolean))];
    if (assocIds.length > 0) {
      const { data: assocs } = await supabase
        .from("public_associations")
        .select("id, full_name, wilaya")
        .in("id", assocIds);

      if (assocs && assocs.length > 0) {
        const map = {};
        for (const a of assocs) map[a.id] = a;
        setAssociationsMap(map);
      } else {
        const { data: profs } = await supabase
          .from("public_profiles")
          .select("id, full_name, wilaya, verification_status")
          .in("id", assocIds);

        const map = {};
        for (const p of profs || []) map[p.id] = p;
        setAssociationsMap(map);
      }
    }

    setLoading(false);
  }

  async function fetchUserApplications(userId) {
    const { data, error } = await supabase
      .from("applications")
      .select("opportunity_id")
      .eq("volunteer_id", userId);

    if (!error && data) {
      setAppliedIds(new Set(data.map((row) => Number(row.opportunity_id))));
    }
  }

  async function handleApply(opportunityId) {
    if (!currentUser?.id) {
      setFeedback({ type: "error", text: "يرجى تسجيل الدخول أولاً للتقديم على الفرصة." });
      return;
    }

    setApplyingId(opportunityId);
    setFeedback(null);

    const { error } = await supabase.from("applications").insert([
      {
        opportunity_id: opportunityId,
        volunteer_id: currentUser.id,
        status: "pending",
      },
    ]);

    if (error) {
      if (error.code === "23505") {
        setFeedback({ type: "error", text: "لقد تقدمت لهذه الفرصة مسبقاً." });
        setAppliedIds((prev) => new Set(prev).add(Number(opportunityId)));
      } else {
        setFeedback({ type: "error", text: "فشل إرسال الطلب: " + error.message });
      }
    } else {
      setAppliedIds((prev) => new Set(prev).add(Number(opportunityId)));
      setFeedback({ type: "success", text: "تم إرسال طلب التطوع بنجاح!" });
    }

    setApplyingId(null);
  }

  const filtered = opportunities.filter((item) => {
    const matchesWilaya = selectedWilaya === "الكل" || item.wilaya === selectedWilaya;
    const q = search.trim().toLowerCase();
    const assocName = associationsMap[item.association_id]?.full_name || "";
    const matchesQuery =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      assocName.toLowerCase().includes(q);
    return matchesWilaya && matchesQuery;
  });

  return (
    <section dir="rtl" className="opportunities-page">
      <header className="opportunities-header">
        <h2>الفرص التطوعية المتاحة</h2>
        <p>اختر مبادرة في ولايتك وساهم في خدمة المجتمع</p>
      </header>

      {feedback && (
        <div className={`alert alert-${feedback.type}`} role="alert">
          {feedback.text}
        </div>
      )}

      <div className="filters-bar">
        <input
          type="text"
          placeholder="ابحث عن مبادرة أو جمعية..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={selectedWilaya}
          onChange={(e) => setSelectedWilaya(e.target.value)}
        >
          {WILAYAS.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>جاري تحميل الفرص...</p>
      ) : filtered.length === 0 ? (
        <p>لا توجد فرص تطوعية مطابقة للبحث حالياً.</p>
      ) : (
        <div className="opportunities-grid">
          {filtered.map((opp) => {
            const alreadyApplied = appliedIds.has(Number(opp.id));
            const assoc = associationsMap[opp.association_id];
            return (
              <article key={opp.id} className="opportunity-card">
                <div className="card-meta">
                  <span>{assoc?.full_name || "جمعية تطوعية"}</span>
                  <span>{opp.wilaya}</span>
                </div>
                <h3>{opp.title}</h3>
                <p>{opp.description}</p>
                <div className="card-footer">
                  {opp.activity_date && <span>تاريخ النشاط: {opp.activity_date}</span>}
                </div>
                <button
                  type="button"
                  disabled={alreadyApplied || applyingId === opp.id}
                  onClick={() => handleApply(opp.id)}
                >
                  {alreadyApplied
                    ? "تم التقديم"
                    : applyingId === opp.id
                    ? "جاري الإرسال..."
                    : "تطوّع الآن"}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}