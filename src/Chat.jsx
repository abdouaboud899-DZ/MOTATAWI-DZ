
import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'

export default function Chat({
  user,
  otherUser,
  ar = true,
  onClose
}) {
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  const userId = user?.id
  const otherId = otherUser?.id

  const otherName =
    otherUser?.full_name ||
    otherUser?.name ||
    otherUser?.email ||
    (ar ? 'المستخدم' : 'User')

  const avatar =
    otherUser?.avatar_url ||
    (typeof otherUser?.avatar_path === 'string' &&
    otherUser.avatar_path.startsWith('http')
      ? otherUser.avatar_path
      : '')

  const initials = otherName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()

  const scrollToBottom = () => {
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'end'
      })
    }, 50)
  }

  const loadMessages = useCallback(async () => {
    if (!userId || !otherId) {
      setLoading(false)
      return
    }

    try {
      const { data, error: fetchError } = await supabase
        .from('direct_messages')
        .select('*')
        .or(
          `and(sender_id.eq.${userId},receiver_id.eq.${otherId}),and(sender_id.eq.${otherId},receiver_id.eq.${userId})`
        )
        .order('created_at', { ascending: true })

      if (fetchError) throw fetchError

      setMessages(data || [])
      setError('')

      // تحديد الرسائل الواردة غير المقروءة كمقروءة
      const unreadIds = (data || [])
        .filter(
          item =>
            item.sender_id === otherId &&
            item.receiver_id === userId &&
            !item.read_at
        )
        .map(item => item.id)

      if (unreadIds.length) {
        await supabase
          .from('direct_messages')
          .update({ read_at: new Date().toISOString() })
          .in('id', unreadIds)
      }
    } catch (err) {
      console.error('Chat loading error:', err)
      setError(
        ar
          ? 'تعذر تحميل الرسائل. تحقق من الاتصال وحاول مجدداً.'
          : 'Unable to load messages. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [userId, otherId, ar])

  useEffect(() => {
    loadMessages()

    const interval = setInterval(() => {
      loadMessages()
    }, 5000)

    return () => clearInterval(interval)
  }, [loadMessages])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async () => {
    const content = message.trim()

    if (!content || sending || !userId || !otherId) return

    setSending(true)
    setError('')

    try {
      const { error: sendError } = await supabase
        .from('direct_messages')
        .insert({
          sender_id: userId,
          receiver_id: otherId,
          content
        })

      if (sendError) throw sendError

      setMessage('')
      await loadMessages()
      inputRef.current?.focus()
    } catch (err) {
      console.error('Message sending error:', err)
      setError(
        ar
          ? 'لم يتم إرسال الرسالة. حاول مرة أخرى.'
          : 'Message could not be sent. Please try again.'
      )
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage()
    }
  }

  const formatTime = value => {
    if (!value) return ''

    return new Date(value).toLocaleTimeString(
      ar ? 'ar-DZ' : 'en-US',
      {
        hour: '2-digit',
        minute: '2-digit'
      }
    )
  }

  const formatDate = value => {
    if (!value) return ''

    return new Date(value).toLocaleDateString(
      ar ? 'ar-DZ' : 'en-US',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }
    )
  }

  const getDateKey = value => {
    if (!value) return ''
    return new Date(value).toDateString()
  }

  if (!userId || !otherId) {
    return (
      <div className="mdz-chat-error">
        {ar
          ? 'تعذر فتح المحادثة: معلومات الحساب غير مكتملة.'
          : 'Unable to open conversation: missing account information.'}
      </div>
    )
  }

  return (
    <div
      className="mdz-chat"
      dir={ar ? 'rtl' : 'ltr'}
    >
      <style>{`
        .mdz-chat {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: min(720px, 85vh);
          min-height: 420px;
          background: #fff;
          border: 1px solid #e8ecef;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 12px 40px rgba(20, 50, 60, .12);
          color: #172b35;
          font-family: inherit;
        }

        .mdz-chat-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 18px;
          background: #fff;
          border-bottom: 1px solid #edf0f2;
          flex-shrink: 0;
        }

        .mdz-chat-avatar {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          overflow: hidden;
          background: linear-gradient(135deg, #087f5b, #174a8b);
          color: white;
          font-weight: 800;
          font-size: 15px;
        }

        .mdz-chat-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .mdz-chat-user {
          flex: 1;
          min-width: 0;
        }

        .mdz-chat-user strong {
          display: block;
          font-size: 15px;
          font-weight: 800;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .mdz-chat-user small {
          display: block;
          margin-top: 4px;
          color: #087f5b;
          font-size: 12px;
        }

        .mdz-chat-close {
          width: 36px;
          height: 36px;
          border: 0;
          border-radius: 50%;
          background: #f1f4f5;
          color: #42545d;
          font-size: 22px;
          cursor: pointer;
          display: grid;
          place-items: center;
        }

        .mdz-chat-close:hover {
          background: #e5efeb;
          color: #087f5b;
        }

        .mdz-chat-messages {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          padding: 20px 16px;
          background:
            radial-gradient(circle at 15px 15px, rgba(8,127,91,.035) 1px, transparent 1.5px),
            #f7f9f8;
          background-size: 28px 28px;
        }

        .mdz-chat-date {
          display: flex;
          justify-content: center;
          margin: 12px 0 20px;
        }

        .mdz-chat-date span {
          background: #e9efec;
          color: #60736b;
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 11px;
        }

        .mdz-chat-row {
          display: flex;
          margin: 8px 0;
          width: 100%;
        }

        .mdz-chat-row.mine {
          justify-content: flex-start;
        }

        .mdz-chat-row.theirs {
          justify-content: flex-end;
        }

        .mdz-chat-bubble {
          max-width: min(76%, 480px);
          padding: 10px 14px 7px;
          border-radius: 17px;
          overflow-wrap: anywhere;
          box-shadow: 0 2px 5px rgba(0,0,0,.035);
        }

        .mdz-chat-row.mine .mdz-chat-bubble {
          background: #087f5b;
          color: white;
          border-bottom-right-radius: 5px;
        }

        .mdz-chat-row.theirs .mdz-chat-bubble {
          background: white;
          color: #263a43;
          border: 1px solid #edf0f0;
          border-bottom-left-radius: 5px;
        }

        .mdz-chat-content {
          white-space: pre-wrap;
          line-height: 1.65;
          font-size: 14px;
        }

        .mdz-chat-meta {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 5px;
          margin-top: 4px;
          font-size: 10px;
          opacity: .75;
        }

        .mdz-chat-status {
          font-size: 11px;
          font-weight: 800;
        }

        .mdz-chat-empty {
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          color: #71817b;
          gap: 10px;
        }

        .mdz-chat-empty-icon {
          width: 64px;
          height: 64px;
          border-radius: 22px;
          display: grid;
          place-items: center;
          background: #e7f2ed;
          color: #087f5b;
          font-size: 30px;
        }

        .mdz-chat-empty strong {
          color: #244238;
          font-size: 15px;
        }

        .mdz-chat-error {
          padding: 10px 14px;
          background: #fff0ef;
          color: #b42318;
          font-size: 12px;
          text-align: center;
        }

        .mdz-chat-error:empty {
          display: none;
        }

        .mdz-chat-footer {
          padding: 12px 14px;
          background: white;
          border-top: 1px solid #edf0f2;
          flex-shrink: 0;
        }

        .mdz-chat-compose {
          display: flex;
          align-items: flex-end;
          gap: 9px;
          background: #f2f5f4;
          padding: 7px 8px 7px 10px;
          border-radius: 22px;
        }

        .mdz-chat-compose textarea {
          flex: 1;
          min-width: 0;
          max-height: 110px;
          min-height: 38px;
          resize: none;
          border: 0;
          outline: 0;
          background: transparent;
          color: #243a35;
          font: inherit;
          font-size: 14px;
          line-height: 1.6;
          padding: 8px 5px;
        }

        .mdz-chat-compose textarea::placeholder {
          color: #899892;
        }

        .mdz-chat-send {
          width: 40px;
          height: 40px;
          border: 0;
          border-radius: 50%;
          flex-shrink: 0;
          background: #087f5b;
          color: white;
          font-size: 17px;
          cursor: pointer;
          display: grid;
          place-items: center;
          transition: .2s;
        }

        .mdz-chat-send:hover {
          background: #065640;
          transform: scale(1.04);
        }

        .mdz-chat-send:disabled {
          opacity: .45;
          cursor: not-allowed;
          transform: none;
        }

        .mdz-chat-hint {
          text-align: center;
          color: #9aa6a1;
          font-size: 10px;
          margin-top: 7px;
        }

        @media(max-width: 600px) {
          .mdz-chat {
            height: 100%;
            min-height: 0;
            border-radius: 0;
            border: 0;
            box-shadow: none;
          }

          .mdz-chat-header {
            padding: 11px 13px;
          }

          .mdz-chat-messages {
            padding: 15px 11px;
          }

          .mdz-chat-bubble {
            max-width: 86%;
          }

          .mdz-chat-footer {
            padding: 9px;
            padding-bottom: max(9px, env(safe-area-inset-bottom));
          }
        }
      `}</style>

      <header className="mdz-chat-header">
        <div className="mdz-chat-avatar">
          {avatar
            ? <img src={avatar} alt={otherName} />
            : initials}
        </div>

        <div className="mdz-chat-user">
          <strong>{otherName}</strong>
          <small>
            {ar ? 'محادثة خاصة' : 'Private conversation'}
          </small>
        </div>

        {onClose && (
          <button
            type="button"
            className="mdz-chat-close"
            onClick={onClose}
            aria-label={ar ? 'إغلاق المحادثة' : 'Close chat'}
          >
            ×
          </button>
        )}
      </header>

      <main className="mdz-chat-messages">
        {loading ? (
          <div className="mdz-chat-empty">
            <div className="mdz-chat-empty-icon">💬</div>
            <span>{ar ? 'جارٍ تحميل المحادثة...' : 'Loading conversation...'}</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="mdz-chat-empty">
            <div className="mdz-chat-empty-icon">✉</div>
            <strong>
              {ar ? 'ابدأ محادثتك الآن' : 'Start your conversation'}
            </strong>
            <span>
              {ar
                ? `أرسل أول رسالة إلى ${otherName}`
                : `Send the first message to ${otherName}`}
            </span>
          </div>
        ) : (
          messages.map((item, index) => {
            const mine = item.sender_id === userId
            const previous = messages[index - 1]
            const showDate =
              !previous ||
              getDateKey(previous.created_at) !== getDateKey(item.created_at)

            return (
              <div key={item.id || index}>
                {showDate && (
                  <div className="mdz-chat-date">
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                )}

                <div
                  className={`mdz-chat-row ${mine ? 'mine' : 'theirs'}`}
                >
                  <div className="mdz-chat-bubble">
                    <div className="mdz-chat-content">
                      {item.content}
                    </div>

                    <div className="mdz-chat-meta">
                      <span>{formatTime(item.created_at)}</span>

                      {mine && (
                        <span className="mdz-chat-status">
                          {item.read_at ? '✓✓' : '✓'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}

        <div ref={bottomRef} />
      </main>

      {error && (
        <div className="mdz-chat-error">
          {error}
        </div>
      )}

      <footer className="mdz-chat-footer">
        <div className="mdz-chat-compose">
          <textarea
            ref={inputRef}
            value={message}
            onChange={event => setMessage(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={ar ? 'اكتب رسالتك...' : 'Write a message...'}
            rows={1}
            disabled={sending}
          />

          <button
            type="button"
            className="mdz-chat-send"
            onClick={sendMessage}
            disabled={!message.trim() || sending}
            aria-label={ar ? 'إرسال الرسالة' : 'Send message'}
          >
            {sending ? '…' : '➤'}
          </button>
        </div>

        <div className="mdz-chat-hint">
          {ar
            ? 'اضغط Enter للإرسال · Shift + Enter لسطر جديد'
            : 'Enter to send · Shift + Enter for a new line'}
        </div>
      </footer>
    </div>
  )
}
