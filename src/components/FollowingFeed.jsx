import React, { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import PostFeed from '../PostFeed'

export default function FollowingFeed({ user, profile, ar = true, isAuthenticated = false }) {
  const [authorIds, setAuthorIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    async function loadFollowing() {
      if (!isAuthenticated || !user?.id) { setAuthorIds([]); setLoading(false); return }
      setLoading(true); setError('')
      try {
        const [followsResult, friendsResult] = await Promise.all([
          supabase.from('profile_follows').select('following_id').eq('follower_id', user.id),
          supabase.from('friend_requests').select('sender_id, receiver_id').eq('status', 'accepted').or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        ])
        if (followsResult.error) throw followsResult.error
        const ids = new Set((followsResult.data || []).map(row => row.following_id).filter(Boolean))
        ;(friendsResult.data || []).forEach(row => {
          const otherId = row.sender_id === user.id ? row.receiver_id : row.sender_id
          if (otherId && otherId !== user.id) ids.add(otherId)
        })
        if (active) setAuthorIds([...ids].filter(id => id !== user.id))
      } catch (err) {
        if (active) setError(err?.message || (ar ? 'تعذر تحميل قائمة المتابعة.' : 'Could not load following list.'))
      } finally { if (active) setLoading(false) }
    }
    loadFollowing()
    return () => { active = false }
  }, [user?.id, isAuthenticated, ar])

  if (!isAuthenticated) return <section className="dz-following-feed"><h3>{ar ? 'منشورات الأصدقاء والجمعيات التي تتابعها' : 'Posts from friends and followed associations'}</h3><p>{ar ? 'سجّل الدخول لمشاهدة المنشورات المرتبطة بشبكتك.' : 'Sign in to see posts from your network.'}</p></section>
  if (loading) return <section className="dz-following-feed"><h3>{ar ? 'منشورات الأصدقاء والجمعيات التي تتابعها' : 'Posts from your network'}</h3><p>{ar ? 'جارٍ تحميل شبكة المتابعة...' : 'Loading your network...'}</p></section>
  if (error) return <section className="dz-following-feed"><h3>{ar ? 'منشورات الأصدقاء والجمعيات التي تتابعها' : 'Posts from your network'}</h3><p role="alert">{error}</p></section>
  if (!authorIds.length) return <section className="dz-following-feed"><h3>{ar ? 'منشورات الأصدقاء والجمعيات التي تتابعها' : 'Posts from your network'}</h3><p>{ar ? 'لا توجد حسابات تتابعها أو صداقات مقبولة بعد. استكشف الشبكة وابدأ المتابعة.' : 'No followed accounts or accepted friends yet. Explore the network to get started.'}</p></section>
  return <section className="dz-following-feed"><h3>{ar ? 'منشورات الأصدقاء والجمعيات التي تتابعها' : 'Posts from friends and followed associations'}</h3><PostFeed user={user} profile={profile} ar={ar} authorIds={authorIds} publicOnly showComposer={false} title={ar ? 'آخر منشورات شبكتك' : 'Latest from your network'} /></section>
}
