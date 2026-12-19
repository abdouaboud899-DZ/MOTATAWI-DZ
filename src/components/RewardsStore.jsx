import React, { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function RewardsStore({ userId }) {
  const [rewards, setRewards] = useState([])
  const [orders, setOrders] = useState([])
  const [wallet, setWallet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(null)

  const loadData = async () => {
    if (!userId) {
      setMessage('يرجى تسجيل الدخول أولاً.')
      setLoading(false)
      return
    }

    setLoading(true)

    const [walletResult, rewardsResult, ordersResult] = await Promise.all([
      supabase.from('point_wallets')
        .select('balance,total_earned,total_spent')
        .eq('owner_id', userId).maybeSingle(),

      supabase.from('reward_catalog')
        .select('*').eq('is_active', true).order('points_cost'),

      supabase.from('reward_redemptions')
        .select('*').eq('user_id', userId).order('created_at', { ascending: false })
    ])

    if (walletResult.error) setMessage(walletResult.error.message)
    else setWallet(walletResult.data)

    if (rewardsResult.error) setMessage(rewardsResult.error.message)
    else setRewards(rewardsResult.data || [])

    if (ordersResult.error) setMessage(ordersResult.error.message)
    else setOrders(ordersResult.data || [])

    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [userId])

  const redeem = async (reward) => {
    if (!userId) return setMessage('يرجى تسجيل الدخول أولاً.')
    if (Number(wallet?.balance || 0) < Number(reward.points_cost)) {
      return setMessage('رصيد نقاطك غير كافٍ لهذه المكافأة.')
    }

    if (!window.confirm(`هل تريد طلب استبدال: ${reward.title}؟`)) return

    setBusy(reward.id)
    setMessage('')

    const { error } = await supabase.from('reward_redemptions').insert({
      user_id: userId,
      reward_id: reward.id,
      points_cost: reward.points_cost
    })

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('تم إرسال طلب الاستبدال بنجاح. بانتظار موافقة الإدارة.')
      await loadData()
    }

    setBusy(null)
  }

  const statusLabels = {
    pending: 'قيد المراجعة',
    approved: 'تمت الموافقة',
    rejected: 'مرفوض',
    fulfilled: 'تم تسليم المكافأة',
    cancelled: 'ملغى'
  }

  const card = {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: 16,
    display: 'grid',
    gap: 9
  }

  if (loading) return <div style={card}>جارٍ تحميل متجر المكافآت...</div>

  return (
    <div style={{ display: 'grid', gap: 18, direction: 'rtl' }}>
      <div style={{ ...card, background: '#0f2544', color: '#fff' }}>
        <h2 style={{ margin: 0 }}>🎁 متجر مكافآت متطوع DZ</h2>
        <p style={{ margin: 0 }}>استبدل نقاطك بشهادات وخدمات ومكافآت تطوعية.</p>
        <div style={{ fontSize: 28, fontWeight: 900 }}>
          {Number(wallet?.balance || 0).toLocaleString('ar-DZ')} نقطة
        </div>
        <small>رصيدك المتاح للاستبدال</small>
      </div>

      {message && (
        <div role="status" style={{ ...card, color: '#166534', background: '#f0fdf4' }}>
          {message}
        </div>
      )}

      <section>
        <h3 style={{ color: '#0f2544' }}>المكافآت المتاحة</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
          {rewards.map(reward => (
            <article key={reward.id} style={card}>
              <div style={{ fontSize: 27 }}>
                {reward.reward_type === 'certificate' ? '🏅' :
                  reward.reward_type === 'training' ? '🎓' : '🎁'}
              </div>
              <strong style={{ color: '#0f2544', fontSize: 16 }}>{reward.title}</strong>
              <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>{reward.description}</p>
              <strong style={{ color: '#1b6b46' }}>
                {Number(reward.points_cost).toLocaleString('ar-DZ')} نقطة
              </strong>
              {reward.quantity_available !== null && (
                <small>الكمية المتاحة: {reward.quantity_available}</small>
              )}
              <button
                type="button"
                disabled={busy === reward.id || reward.quantity_available === 0}
                onClick={() => redeem(reward)}
                style={{
                  border: 0, borderRadius: 9, padding: 11,
                  background: '#1b6b46', color: '#fff',
                  fontWeight: 800, cursor: 'pointer',
                  opacity: busy === reward.id || reward.quantity_available === 0 ? 0.5 : 1
                }}
              >
                {busy === reward.id ? 'جارٍ الإرسال...' : 'طلب الاستبدال'}
              </button>
            </article>
          ))}
        </div>
        {!rewards.length && <p>لا توجد مكافآت متاحة حالياً.</p>}
      </section>

      <section style={card}>
        <h3 style={{ margin: 0, color: '#0f2544' }}>📋 طلبات الاستبدال الخاصة بي</h3>
        {orders.length ? orders.map(order => {
          const reward = rewards.find(item => item.id === order.reward_id)
          return (
            <div key={order.id} style={{ padding: 10, borderBottom: '1px solid #e2e8f0' }}>
              <strong>{reward?.title || `مكافأة رقم ${order.reward_id}`}</strong>
              <div style={{ fontSize: 13, color: '#64748b' }}>
                {Number(order.points_cost).toLocaleString('ar-DZ')} نقطة
                {' — '}
                {statusLabels[order.status] || order.status}
              </div>
            </div>
          )
        }) : <p style={{ color: '#64748b' }}>لم تقدم أي طلب استبدال بعد.</p>}
      </section>
    </div>
  )
}
