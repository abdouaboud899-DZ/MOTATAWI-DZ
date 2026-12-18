import React, { useCallback, useEffect, useState } from 'react'
import { supabase } from '../supabase'
import Chat from '../Chat'
import './MessagesCenter.css'

export default function MessagesCenter({ user, ar = true, onFindPeople }) {
  const [conversations, setConversations] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const userId = user?.id

  const loadConversations = useCallback(async () => {
    if (!userId) { setConversations([]); setLoading(false); return }
    try {
      const { data: rows, error: messagesError } = await supabase
        .from('direct_messages')
        .select('id,sender_id,receiver_id,content,created_at,read_at')
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order('created_at', { ascending: false })
      if (messagesError) throw messagesError
      const latestByPerson = new Map()
      ;(rows || []).forEach(row => {
        const otherId = row.sender_id === userId ? row.receiver_id : row.sender_id
        if (otherId && !latestByPerson.has(otherId)) latestByPerson.set(otherId, row)
      })
      const ids = [...latestByPerson.keys()]
      if (!ids.length) { setConversations([]); setError(''); return }
      const { data: people, error: peopleError } = await supabase
        .from('public_profiles')
        .select('id,full_name,account_type,wilaya,avatar_path,cover_path,verification_status')
        .in('id', ids)
      if (peopleError) throw peopleError
      const enriched = ids.map(id => {
        const person = (people || []).find(p => p.id === id) || { id, full_name: ar ? 'مستخدم' : 'User' }
        const avatarUrl = person.avatar_path
          ? supabase.storage.from('volunteer-media').getPublicUrl(person.avatar_path).data?.publicUrl || ''
          : ''
        return {
          person: { ...person, avatar_url: avatarUrl },
          lastMessage: latestByPerson.get(id),
          unread: (rows || []).filter(m => m.sender_id === id && m.receiver_id === userId && !m.read_at).length
        }
      }).sort((a,b) => new Date(b.lastMessage?.created_at || 0) - new Date(a.lastMessage?.created_at || 0))
      setConversations(enriched)
      setError('')
    } catch (err) { setError(err?.message || (ar ? 'تعذر تحميل المحادثات.' : 'Could not load conversations.')) }
    finally { setLoading(false) }
  }, [userId, ar])

  useEffect(() => {
    loadConversations()
    const timer = setInterval(loadConversations, 8000)
    return () => clearInterval(timer)
  }, [loadConversations])

  if (!userId || userId === 'guest-mode') return <div className="dz-messages-center"><h2>{ar ? 'المحادثات' : 'Messages'}</h2><p>{ar ? 'سجّل الدخول لعرض محادثاتك وإرسال الرسائل.' : 'Sign in to view conversations and send messages.'}</p></div>
  if (selectedUser) return <div className="dz-messages-center"><button className="dz-messages-back" type="button" onClick={() => { setSelectedUser(null); loadConversations() }}>{ar ? '← العودة إلى المحادثات' : '← Back to conversations'}</button><Chat user={user} otherUser={selectedUser} ar={ar} onClose={() => setSelectedUser(null)} /></div>

  return <section className="dz-messages-center" dir={ar ? 'rtl' : 'ltr'}>
    <div className="dz-messages-heading"><div><h2>{ar ? 'المحادثات' : 'Messages'}</h2><p>{ar ? 'رسائلك الخاصة مع المتطوعين والجمعيات.' : 'Your private conversations with volunteers and associations.'}</p></div><button type="button" onClick={onFindPeople}>{ar ? '＋ محادثة جديدة' : '＋ New conversation'}</button></div>
    {loading ? <p>{ar ? 'جارٍ تحميل المحادثات...' : 'Loading conversations...'}</p> : null}
    {error ? <p className="dz-messages-error" role="alert">{error}</p> : null}
    {!loading && !error && conversations.length === 0 ? <div className="dz-messages-empty"><span>💬</span><strong>{ar ? 'لا توجد محادثات بعد' : 'No conversations yet'}</strong><p>{ar ? 'ابدأ محادثة مع أحد المتطوعين أو الجمعيات.' : 'Start a conversation with a volunteer or association.'}</p><button type="button" onClick={onFindPeople}>{ar ? 'استكشف الأعضاء' : 'Explore members'}</button></div> : null}
    <div className="dz-conversation-list">{conversations.map(({ person, lastMessage, unread }) => <button className="dz-conversation-item" type="button" key={person.id} onClick={() => setSelectedUser(person)}>
      <span className="dz-conversation-avatar">{person.avatar_url ? <img src={person.avatar_url} alt="" /> : (person.full_name || '?').trim().slice(0,1)}</span>
      <span className="dz-conversation-details"><strong>{person.full_name || (ar ? 'مستخدم' : 'User')}</strong><small>{lastMessage?.content || ''}</small></span>
      <span className="dz-conversation-meta"><time>{lastMessage?.created_at ? new Date(lastMessage.created_at).toLocaleDateString(ar ? 'ar-DZ' : 'en-US') : ''}</time>{unread > 0 ? <b>{unread}</b> : null}</span>
    </button>)}</div>
  </section>
}
