import { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function AdminApplicationsPanel() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState('')

  async function loadApplications() {
    setLoading(true)
    setError('')
    try {
      const { data, error } = await supabase
        .from('applications')
        .select('id, opportunity_id, volunteer_id, volunteer_name, status, created_at')
        .order('created_at', { ascending: false })

      if (error) throw error

      const ids = [...new Set((data || []).map(a => a.opportunity_id).filter(Boolean))]
      let opportunities = []

      if (ids.length) {
        const result = await supabase
          .from('opportunities')
          .select('id, title, wilaya')
          .in('id', ids)

        if (result.error) throw result.error
        opportunities = result.data || []
      }

      const byId = Object.fromEntries(opportunities.map(o => [String(o.id), o]))
      setRows((data || []).map(a => ({
        ...a,
        opportunity: byId[String(a.opportunity_id)] || null
      })))
    } catch (err) {
      setError(err.message || 'تعذر تحميل الطلبات.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadApplications() }, [])

  async function changeStatus(id, status) {
    setSaving(id)
    setError('')
    try {
      const { error } = await supabase
        .from('applications')
        .update({ status })
        .eq('id', id)

      if (error) throw error

      setRows(prev => prev.map(a => a.id === id ? { ...a, status } : a))
    } catch (err) {
      setError(err.message || 'تعذر تحديث حالة الطلب. تحقق من صلاحيات قاعدة البيانات.')
    } finally {
      setSaving('')
    }
  }

  const statusText = status => {
    const s = String(status || 'pending').toLowerCase()
    return s === 'approved' || s === 'accepted' ? 'مقبول'
      : s === 'rejected' ? 'مرفوض' : 'قيد المراجعة'
  }

  return (
    <section style={{ background: '#fff', border: '1px solid #dbe3ec', borderRadius: '14px', padding: '18px', margin: '16px 0', display: 'grid', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <h2 style={{ margin: 0, color: '#0f2544' }}>إدارة طلبات التطوع</h2>
        <button onClick={loadApplications} style={{ padding: '8px 14px', border: 0, borderRadius: '8px', background: '#0f766e', color: '#fff', cursor: 'pointer' }}>تحديث الطلبات</button>
      </div>

      {error && <p style={{ color: '#dc2626', background: '#fef2f2', padding: '10px', borderRadius: '8px', direction: 'rtl' }}>{error}</p>}
      {loading ? <p>جارٍ تحميل الطلبات...</p> : rows.length === 0 ? <p style={{ textAlign: 'center', padding: '20px' }}>لا توجد طلبات تطوع حالياً.</p> : rows.map(a => (
        <article key={a.id} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px', display: 'grid', gap: '8px', direction: 'rtl' }}>
          <strong style={{ color: '#0f2544' }}>{a.volunteer_name || 'متطوع'}</strong>
          <span>الفرصة: {a.opportunity?.title || a.opportunity_id}</span>
          <span>الولاية: {a.opportunity?.wilaya || 'غير محددة'}</span>
          <span>الحالة الحالية: <strong>{statusText(a.status)}</strong></span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button disabled={saving === a.id || a.status === 'approved'} onClick={() => changeStatus(a.id, 'approved')} style={{ padding: '8px 14px', border: 0, borderRadius: '7px', background: '#15803d', color: '#fff', cursor: 'pointer' }}>قبول الطلب</button>
            <button disabled={saving === a.id || a.status === 'rejected'} onClick={() => changeStatus(a.id, 'rejected')} style={{ padding: '8px 14px', border: 0, borderRadius: '7px', background: '#dc2626', color: '#fff', cursor: 'pointer' }}>رفض الطلب</button>
            {saving === a.id && <span>جارٍ الحفظ...</span>}
          </div>
        </article>
      ))}
    </section>
  )
}