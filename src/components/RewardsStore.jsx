import React, { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function RewardsStore({ userId, showAdminManagement = false }) {
  const [rewards, setRewards] = useState([])
  const [orders, setOrders] = useState([])
  const [adminOrders, setAdminOrders] = useState([])
  const [wallet, setWallet] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(null)

  const loadData = async () => {
    if (!userId) {
      setLoading(false)
      return
    }

    const [walletResult, rewardsResult, ordersResult, adminResult] = await Promise.all([
      supabase.from('point_wallets').select('balance,total_earned,total_spent')
        .eq('owner_id', userId).maybeSingle(),
      supabase.from('reward_catalog').select('*').eq('is_active', true).order('points_cost'),
      supabase.from('reward_redemptions').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.rpc('is_active_platform_admin')
    ])

    setWallet(walletResult.data)
    setRewards(rewardsResult.data || [])
    setOrders(ordersResult.data || [])
    setIsAdmin(adminResult.data === true)

    if (showAdminManagement && adminResult.data === true) {
      const { data } = await supabase.from('reward_redemptions')
        .select('*, reward_catalog(title,description)')
        .order('created_at', { ascending: false })
      setAdminOrders(data || [])
    }

    if (walletResult.error || rewardsResult.error || ordersResult.error) {
      setMessage('تعذر تحميل بعض البيانات. يرجى تحديث الصفحة.')
    }

    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [userId])

  const redeem = async (reward) => {
    if (Number(wallet?.balance || 0) < Number(reward.points_cost)) {
      return setMessage('رصيد نقاطك غير كافٍ.')
    }

    if (!window.confirm(`هل تريد طلب استبدال: ${reward.title}؟`)) return

    setBusy(reward.id)
    setMessage('')

    const { error } = await supabase.from('reward_redemptions').insert({
      user_id: userId,
      reward_id: reward.id,
      points_cost: reward.points_cost
    })

    setMessage(error ? error.message : 'تم إرسال طلبك بنجاح، بانتظار موافقة الإدارة.')
    await loadData()
    setBusy(null)
  }

  const updateOrder = async (order, status) => {
    const labels = {
      approved: 'الموافقة وخصم النقاط',
      rejected: 'رفض الطلب',
      fulfilled: 'تأكيد تسليم المكافأة'
    }

    if (!window.confirm(`هل تريد ${labels[status]}؟`)) return

    setBusy(order.id)
    setMessage('')

    const { error } = await supabase.from('reward_redemptions')
      .update({ status })
      .eq('id', order.id)
      .eq('status', order.status)

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('تم تحديث الطلب بنجاح.')
    }

    await loadData()
    setBusy(null)
  }

  const statusLabels = {
    pending: 'قيد المراجعة',
    approved: 'تمت الموافقة',
    rejected: 'مرفوض',
    fulfilled: 'تم التسليم',
    cancelled: 'ملغى'
  }

  const card = {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: 15,
    display: 'grid',
    gap: 9
  }

  const button = (background) => ({
    border: 0, borderRadius: 8, padding: '9px 12px',
    background, color: '#fff', cursor: 'pointer',
    fontWeight: 700, fontFamily: 'inherit'
  })

  if (loading) return <div style={card}>جارٍ تحميل متجر المكافآت...</div>

  return (
    <div style={{ display: 'grid', gap: 18, direction: 'rtl' }}>
      <div style={{ ...card, background: '#0f2544', color: '#fff' }}>
        <h2 style={{ margin: 0 }}>🎁 متجر مكافآت متطوع DZ</h2>
        <p style={{ margin: 0 }}>استبدل نقاطك بشهادات وخدمات ومكافآت تطوعية.</p>
        <div style={{ fontSize: 28, fontWeight: 900 }}>
          {Number(wallet?.balance || 0).toLocaleString('ar-DZ')} نقطة
        </div>
        <small>رصيدك الحالي</small>
      </div>

      {message && <div style={{ ...card, color: '#166534', background: '#f0fdf4' }}>{message}</div>}

      <section>
        <h3>🎁 المكافآت المتاحة</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
          {rewards.map(reward => (
            <article key={reward.id} style={card}>
              <div style={{ fontSize: 27 }}> {reward.reward_type === 'certificate' ? '🏅' : reward.reward_type === 'training' ? '🎓' : '🎁'} </div>
              <strong>{reward.title}</strong>
              <p style={{ margin: 0, color: '#64748b' }}>{reward.description}</p>
              <strong style={{ color: '#1b6b46' }}>{Number(reward.points_cost).toLocaleString('ar-DZ')} نقطة</strong>
              {reward.quantity_available !== null && <small>الكمية المتاحة: {reward.quantity_available}</small>}
              <button style={button('#1b6b46')} disabled={busy === reward.id || reward.quantity_available === 0}
                onClick={() => redeem(reward)}>
                {busy === reward.id ? 'جارٍ الإرسال...' : 'طلب الاستبدال'}
              </button>
            </article>
          ))}
        </div>
        {!rewards.length && <p>لا توجد مكافآت متاحة حالياً.</p>}
      </section>

      <section style={card}>
        <h3 style={{ margin: 0 }}>📋 طلبات الاستبدال الخاصة بي</h3>
        {orders.length ? orders.map(order => (
          <div key={order.id} style={{ padding: 9, borderBottom: '1px solid #e2e8f0' }}>
            <strong>{rewards.find(r => r.id === order.reward_id)?.title || `مكافأة رقم ${order.reward_id}`}</strong>
            <div style={{ color: '#64748b', fontSize: 13 }}>
              {Number(order.points_cost).toLocaleString('ar-DZ')} نقطة — {statusLabels[order.status] || order.status}
            </div>
          </div>
        )) : <p>لم تقدم أي طلب استبدال بعد.</p>}
      </section>

      {showAdminManagement && isAdmin && (
        <section style={{ ...card, border: '2px solid #1b6b46' }}>
          <h2 style={{ margin: 0, color: '#0f2544' }}>🛡️ إدارة طلبات الاستبدال</h2>
          <p style={{ margin: 0, color: '#64748b' }}>مراجعة طلبات المتطوعين وإدارة تسليم المكافآت.</p>
          {adminOrders.length ? adminOrders.map(order => (
            <div key={order.id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, display: 'grid', gap: 9 }}>
              <strong>{order.reward_catalog?.title || `مكافأة رقم ${order.reward_id}`}</strong>
              <small>رقم الطلب: {order.id} | صاحب الطلب: {order.user_id}</small>
              <strong>{Number(order.points_cost).toLocaleString('ar-DZ')} نقطة</strong>
              <span style={{ color: '#64748b' }}>الحالة: {statusLabels[order.status] || order.status}</span>

              {order.status === 'pending' && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button style={button('#16803d')} disabled={busy === order.id} onClick={() => updateOrder(order, 'approved')}>موافقة وخصم النقاط</button>
                  <button style={button('#b91c1c')} disabled={busy === order.id} onClick={() => updateOrder(order, 'rejected')}>رفض الطلب</button>
                </div>
              )}

              {order.status === 'approved' && (
                <button style={button('#2563eb')} disabled={busy === order.id} onClick={() => updateOrder(order, 'fulfilled')}>تأكيد تسليم المكافأة</button>
              )}
            </div>
          )) : <p>لا توجد طلبات استبدال حالياً.</p>}
        </section>
      )}
    </div>
  )
}

