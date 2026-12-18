import React, { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function ProfileView({ profile, onSignOut, onBack }) {
  const [wallet, setWallet] = useState(null)
  const [loading, setLoading] = useState(true)
  const userId = profile?.id

  useEffect(() => {
    let active = true

    async function loadWallet() {
      if (!userId) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('point_wallets')
        .select('balance,total_earned,total_spent')
        .eq('owner_id', userId)
        .maybeSingle()

      if (!active) return
      if (error) console.error('Wallet error:', error)
      setWallet(data || { balance: 0, total_earned: 0, total_spent: 0 })
      setLoading(false)
    }

    loadWallet()
    return () => { active = false }
  }, [userId])

  return (
    <div dir="rtl" style={{ background: '#fff', borderRadius: 18, padding: 18, boxShadow: '0 8px 20px rgba(15,37,68,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: '#0f2544', fontWeight: 800 }}>الملف الشخصي</h2>
        {onBack && <button type="button" onClick={onBack} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700 }}>رجوع</button>}
      </div>

      <p style={{ margin: '0 0 16px', color: '#334155', fontWeight: 700 }}>
        الاسم: {profile?.full_name || 'زائر'}
      </p>

      <div style={{ background: 'linear-gradient(135deg,#0f2544,#1b6b46)', color: '#fff', borderRadius: 16, padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 14, opacity: .9 }}>رصيد نقاط التطوع</div>
        <div style={{ fontSize: 36, fontWeight: 900, margin: '8px 0' }}>
          {loading ? '...' : (wallet?.balance || 0).toLocaleString('ar-DZ')}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13 }}>
          <span>إجمالي المكتسب: {loading ? '...' : wallet?.total_earned || 0}</span>
          <span>إجمالي المصروف: {loading ? '...' : wallet?.total_spent || 0}</span>
        </div>
      </div>

      {typeof onSignOut === 'function' && (
        <button type="button" onClick={onSignOut} style={{ padding: '8px 16px', borderRadius: 999, border: 'none', background: '#0f2544', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
          تسجيل الخروج
        </button>
      )}
    </div>
  )
}
