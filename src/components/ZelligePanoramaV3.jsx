import React, { useState } from 'react'

const softZelligeBg =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="0 0 280 280">
      <rect width="280" height="280" fill="#092d56"/>
      <g fill="none" stroke="#ffd54f" stroke-width="1.25" opacity="0.22">
        <polygon points="140,22 198,55 198,121 140,154 82,121 82,55"/>
        <circle cx="140" cy="88" r="24" stroke="#38bdf8"/>
      </g>
      <path d="M0 140 L70 105 L140 140 L210 105 L280 140" fill="none" stroke="#10b981" stroke-width="1.75" opacity="0.24"/>
    </svg>`
  )

export default function ZelligePanoramaV3({ ar, session, opportunities = [], onOpenDiscover, onFocusAuth, onOpenLogin, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const userEmail = session && session.user && session.user.email ? session.user.email : ''
  const displayName = userEmail ? userEmail.split('@')[0] : (ar ? '\u0627\u0644\u062d\u0633\u0627\u0628' : 'Account')
  const brandTitle = ar ? '\u0645\u062a\u0637\u0648\u0639 DZ' : 'MOTATAWI DZ'

  const friendsPosts = Array.isArray(opportunities) && opportunities.length > 0
    ? opportunities.slice(0, 4)
    : [
        {
          id: 'fp1',
          author: ar ? '\u0635\u062f\u064a\u0642 \u0645\u062a\u0637\u0648\u0639' : 'Volunteer Friend',
          title: ar ? '\u0645\u0634\u0627\u0631\u0643\u0629 \u0641\u064a \u0645\u0628\u0627\u062f\u0631\u0629 \u062a\u0634\u062c\u064a\u0631' : 'Tree Planting Update',
          body: ar ? '\u0646\u0642\u0644 \u0645\u0628\u0627\u0634\u0631 \u0644\u0623\u062c\u0648\u0627\u0621 \u0627\u0644\u062a\u0637\u0648\u0639 \u0648\u0627\u0644\u0645\u0628\u0627\u062f\u0631\u0627\u062a \u0627\u0644\u0645\u062d\u0644\u064a\u0629.' : 'Sharing moments from local volunteer initiatives.'
        },
        {
          id: 'fp2',
          author: ar ? '\u0645\u062a\u0627\u0628\u0650\u0639 \u0646\u0634\u0637' : 'Active Follower',
          title: ar ? '\u062a\u0646\u0633\u064a\u0642 \u062d\u0645\u0644\u0629 \u062a\u0636\u0627\u0645\u0646' : 'Solidarity Drive Note',
          body: ar ? '\u062a\u062d\u0636\u064a\u0631 \u0627\u0644\u062c\u0647\u0648\u062f \u0648\u0627\u0644\u062a\u0648\u0627\u0635\u0644 \u0628\u064a\u0646 \u0627\u0644\u0645\u062a\u0637\u0648\u0639\u064a\u0646.' : 'Coordinating notes and updates across volunteers.'
        }
      ]

  return (
    <>
      <header className="dz-v4-pano-header dz-step1-modern">
        <div className="dz-v4-top-row dz-v4-right-stack">
          <div className="dz-v4-avatar-box">
            <button type="button" className="dz-v4-avatar-btn" onClick={() => setMenuOpen(o => !o)}>
              <img src={softZelligeBg} alt={displayName} className="dz-v4-avatar-pic" />
              <span>{displayName}</span>
            </button>
            {menuOpen && (
              <div className="dz-v4-avatar-menu">
                <button type="button" onClick={() => { setMenuOpen(false); onFocusAuth && onFocusAuth() }}>
                  {ar ? '\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062e\u0635\u064a' : 'Profile'}
                </button>
                <button type="button" onClick={() => { setMenuOpen(false); onOpenLogin && onOpenLogin() }}>
                  {ar ? '\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644' : 'Log in'}
                </button>
                {session && typeof onLogout === 'function' && (
                  <button type="button" className="dz-v4-logout" onClick={() => { setMenuOpen(false); onLogout() }}>
                    {ar ? '\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062e\u0631\u0648\u062c' : 'Log out'}
                  </button>
                )}
              </div>
            )}
          </div>

          <button type="button" className="dz-v4-discover-only" onClick={() => onOpenDiscover && onOpenDiscover()}>
            {ar ? '\u0627\u0643\u062a\u0634\u0641 \u0627\u0644\u062c\u0632\u0627\u0626\u0631' : 'Discover Algeria'}
          </button>
        </div>

        <div className="dz-v4-pano-canvas dz-step1-canvas">
          <img
            src={softZelligeBg}
            alt={ar ? '\u0647\u0648\u064a\u0629 \u0645\u062a\u0637\u0648\u0639 DZ' : 'Motatawi DZ Identity'}
            className="dz-v4-pano-bg dz-step1-bg"
          />
          <div className="dz-v4-pano-center dz-step1-center">
            <div className="dz-v4-map-pill">{ar ? '\u0627\u0644\u062c\u0632\u0627\u0626\u0631 \u2022 \u0647\u0648\u064a\u0629 \u0627\u0644\u0645\u0646\u0635\u0629' : 'Algeria \u2022 Platform Identity'}</div>
            <div className="dz-v4-center-logo">{brandTitle}</div>
          </div>
        </div>
      </header>

      <section className="dz-v4-friends-feed dz-step1-card" aria-label={ar ? '\u0645\u0646\u0634\u0648\u0631\u0627\u062a \u0627\u0644\u0623\u0635\u062f\u0642\u0627\u0621 \u0648\u0627\u0644\u0645\u062a\u0627\u0628\u0639\u064a\u0646' : 'Friends & Followers Posts'}>
        <h3 style={{ margin: 0, color: '#092d56', fontWeight: 900 }}>
          {ar ? '\u0645\u0646\u0634\u0648\u0631\u0627\u062a \u0627\u0644\u0623\u0635\u062f\u0642\u0627\u0621 \u0648\u0627\u0644\u0645\u062a\u0627\u0628\u0639\u064a\u0646' : 'Friends & Followers Posts'}
        </h3>
        <div className="dz-v4-friends-grid">
          {friendsPosts.map((post, idx) => (
            <article key={post.id || idx} className="dz-v4-friend-card dz-step1-subcard">
              <div className="dz-v4-friend-meta">{post.author || (ar ? '\u0645\u062a\u0637\u0648\u0639' : 'Volunteer')}</div>
              <strong style={{ display: 'block', color: '#092d56', marginBottom: '4px' }}>{post.title || post.name}</strong>
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#334155' }}>{post.body || post.description || ''}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
