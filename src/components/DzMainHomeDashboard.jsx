import React, { useState } from 'react'
import FollowingFeed from './FollowingFeed'

export default function DzMainHomeDashboard({
  onSelectTab,
  onOpenLogin,
  onOpenRegister,
  onLogout,
  onToggleLang,
  lang = 'ar',
  searchQuery = '',
  userName = '\u0639\u0628\u062f \u0627\u0644\u0628\u0627\u0633\u0637',
  userAvatarUrl = '',
  liveStats = {},
  user = null,
  profile = null,
  isAuthenticated = false
}) {
  const [statusBanner, setStatusBanner] = useState('')
  const [extraPostsCount, setExtraPostsCount] = useState(0)
  const [postCounts, setPostCounts] = useState({
    comments: 0,
    reposts: 0,
    likes: 0
  })
  const [showCommentBox, setShowCommentBox] = useState(false)
  const [commentInput, setCommentInput] = useState('')
  const [commentsList, setCommentsList] = useState([])

  const fmt = (n) => liveStats.loading ? 'â€¦' : Number(n || 0).toLocaleString('en-US')

  const stats = [
    {
      id: 'opportunities',
      num: fmt(liveStats.opportunitiesCount ?? 0),
      label: '\u0641\u0631\u0635\u0629 \u062a\u0637\u0648\u0639\u064a\u0629',
      icon: '\uD83D\uDCE2',
      targetLabel: '\u0641\u0631\u0635 \u0627\u0644\u062a\u0637\u0648\u0639'
    },
    {
      id: 'network',
      num: fmt(liveStats.associationsCount ?? 0),
      label: '\u062c\u0645\u0639\u064a\u0629 \u0645\u0639\u062a\u0645\u062f\u0629',
      icon: '\uD83C\uDFE2',
      targetLabel: '\u0627\u0644\u062c\u0645\u0639\u064a\u0627\u062a \u0627\u0644\u0645\u0639\u062a\u0645\u062f\u0629'
    },
    {
      id: 'requests',
      num: fmt(liveStats.requestsCount ?? 0),
      label: '\u0637\u0644\u0628 \u062a\u0637\u0648\u0639',
      icon: '\u2764\uFE0F',
      targetLabel: '\u0637\u0644\u0628\u0627\u062a \u0627\u0644\u062a\u0637\u0648\u0639'
    },
    {
      id: 'community',
      num: fmt(liveStats.membersCount ?? 0),
      label: '\u0639\u0636\u0648 \u0641\u064a \u0627\u0644\u0645\u062c\u062a\u0645\u0639',
      icon: '\uD83D\uDC65',
      targetLabel: '\u0627\u0644\u0645\u062c\u062a\u0645\u0639 \u0627\u0644\u062a\u0637\u0648\u0639\u064a'
    }
  ]


  const goTab = (key, label) => {
    setStatusBanner('\u062a\u0645 \u0627\u0644\u0627\u0646\u062a\u0642\u0627\u0644 \u0625\u0644\u0649: ' + label)
    if (typeof onSelectTab === 'function') {
      onSelectTab(key)
    }
  }

  const handleLikeClick = () => {
    setPostCounts((prev) => {
      const nextLikes = (prev.likes || 0) + 1
      setStatusBanner('\u062a\u0645 \u0627\u0644\u0625\u0639\u062c\u0627\u0628 \u0628\u0627\u0644\u0645\u0646\u0634\u0648\u0631 (' + nextLikes + ')')
      return { ...prev, likes: nextLikes }
    })
  }

  const handleRepostClick = () => {
    setPostCounts((prev) => {
      const nextReposts = (prev.reposts || 0) + 1
      setStatusBanner('\u062a\u0645\u062a \u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0645\u0646\u0634\u0648\u0631 (' + nextReposts + ')')
      return { ...prev, reposts: nextReposts }
    })
  }

  const handleAddComment = (e) => {
    e.preventDefault()
    const clean = commentInput.trim()
    if (!clean) return
    setCommentsList((prev) => [...prev, { id: Date.now(), author: userName, text: clean }])
    setPostCounts((prev) => ({ ...prev, comments: (prev.comments || 0) + 1 }))
    setCommentInput('')
    setStatusBanner('\u062a\u0645\u062a \u0625\u0636\u0627\u0641\u0629 \u062a\u0639\u0644\u064a\u0642\u0643 \u0628\u0646\u062c\u0627\u062d')
  }

  return (
    <section id="dz-live-main-home" dir="rtl" className="dz-live-home-wrapper">
      

      {statusBanner ? (
        <div className="dz-live-status-bar">
          <span>{'âœ¦ ' + statusBanner}</span>
          <button type="button" onClick={() => setStatusBanner('')}>{'âœ•'}</button>
        </div>
      ) : null}

      <div className="dz-live-stats-grid">
        {stats.map((item) => (
          <button
            key={item.id}
            type="button"
            className="dz-live-stat-card"
            onClick={() => goTab(item.id, item.targetLabel)}
          >
            <span className="dz-live-stat-icon">{item.icon}</span>
            <div className="dz-live-stat-text">
              <strong>{item.num}</strong>
              <span>{item.label}</span>
            </div>
          </button>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
          gap: '14px',
          alignItems: 'start'
        }}
      >
        <article className="dz-live-panel dz-panel-navy dz-home-following-panel">
          <FollowingFeed user={user} profile={profile} ar={lang === 'ar'} isAuthenticated={isAuthenticated} />
        </article>


      </div>

      <footer className="dz-live-footer">
        <span>{'âœ¦ \u0623\u0647\u0644\u0627\u064b \u0645\u062a\u0637\u0648\u0639 DZ - \u0645\u0646 \u0627\u0644\u062c\u0632\u0627\u0626\u0631\u060c \u0628\u0631\u0648\u062d \u0627\u0644\u062a\u0637\u0648\u0639 \u0648\u0627\u0644\u0639\u0637\u0627\u0621 âœ¦'}</span>
      </footer>
    </section>
  )
}
