import React, { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function LeaderboardView({ onBack }) {
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadLeaders() {
      const { data, error } = await supabase.rpc('get_points_leaderboard')

      if (error) {
        console.error('Leaderboard error:', error)
        setError('تعذر تحميل لوحة الشرف حالياً.')
      } else {
        setLeaders(data || [])
      }
      setLoading(false)
    }

    loadLeaders()
  }, [])

  return (
    <div dir="rtl" style={{ background: '#fff', borderRadius: 18, padding: 18, boxShadow: '0 8px 20px rgba(15,37,68,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: '#0f2544', fontWeight: 800 }}>🏆 لوحة الشرف</h2>
        {onBack && <button type="button" onClick={onBack} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700 }}>رجوع</button>}
      </div>

      {loading ? <p>جارٍ تحميل الترتيب...</p> :
        error ? <p style={{ color: '#dc2626' }}>{error}</p> :
        leaders.length === 0 ? <p style={{ color: '#64748b', textAlign: 'center' }}>لا توجد نقاط مسجلة حتى الآن.</p> :
        leaders.map((leader, index) => (
          <div key={leader.volunteer_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 8, gap: 10 }}>
            <strong>{index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '#' + (index + 1)} - {leader.full_name || 'متطوع'}</strong>
            <span style={{ color: '#1b6b46', fontWeight: 800, whiteSpace: 'nowrap' }}>{Number(leader.total_earned || 0).toLocaleString('ar-DZ')} نقطة</span>
          </div>
        ))
      }
    </div>
  )
}
