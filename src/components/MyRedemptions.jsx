import { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function MyRedemptions({ userId }) {
  const [orders, setOrders] = useState([])
  const [rewards, setRewards] = useState([])
  const [wallet, setWallet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const statusLabels = {
    pending: 'قيد المراجعة',
    approved: 'تمت الموافقة',
    rejected: 'مرفوض',
    fulfilled: 'تم التسليم',
    cancelled: 'ملغى'
  }

  useEffect(() => {
    async function loadData() {
      if (!userId) {
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const [ordersResult, rewardsResult, walletResult] = await Promise.all([
        supabase.from('reward_redemptions')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),

        supabase.from('reward_catalog')
          .select('id,title')
          .eq('is_active', true),

        supabase.from('point_wallets')
          .select('balance')
          .eq('owner_id', userId)
          .maybeSingle()
      ])

      if (ordersResult.error || rewardsResult.error || walletResult.error) {
        setError('تعذر تحميل بيانات الاستبدال. يرجى تحديث الصفحة.')
      } else {
        setOrders(ordersResult.data || [])
        setRewards(rewardsResult.data || [])
        setWallet(walletResult.data)
      }

      setLoading(false)
    }

    loadData()
  }, [userId])

  const card = {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: 16,
    display: 'grid',
    gap: 12
  }

  if (loading) return <div style={card}>جارٍ تحميل طلباتك...</div>

  return (
    <div style={{ display: 'grid', gap: 16, direction: 'rtl' }}>
      <section style={{ ...card, background: '#0f2544', color: '#fff' }}>
        <h2 style={{ margin: 0 }}>🎁 نقاطي وطلباتي</h2>
        <div style={{ fontSize: 28, fontWeight: 900 }}>
          {Number(wallet?.balance || 0).toLocaleString('ar-DZ')} نقطة
        </div>
        <small>رصيد نقاطك الحالي</small>
      </section>

      {error && <div style={{ ...card, color: '#b91c1c' }}>{error}</div>}

      <section style={card}>
        <h3 style={{ margin: 0 }}>📋 طلبات الاستبدال الخاصة بي</h3>

        {orders.length ? orders.map(order => {
          const reward = rewards.find(r => r.id === order.reward_id)

          return (
            <article key={order.id}
              style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 10 }}>
              <strong>{reward?.title || 'مكافأة تطوعية'}</strong>
              <div style={{ color: '#64748b', marginTop: 7 }}>
                {Number(order.points_cost).toLocaleString('ar-DZ')} نقطة
              </div>
              <div style={{ marginTop: 7, fontWeight: 700 }}>
                الحالة: {statusLabels[order.status] || order.status}
              </div>
            </article>
          )
        }) : <p>لم تقدم أي طلب استبدال بعد.</p>}
      </section>
    </div>
  )
}
