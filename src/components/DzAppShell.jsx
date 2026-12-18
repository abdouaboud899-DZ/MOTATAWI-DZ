import React from 'react'
import DzPanoramaBanner from './DzPanoramaBanner'
import './DzAppShell.css'

const BASE_NAV = [
  { key: 'home', label: 'الرئيسية', icon: '⌂' },
  { key: 'discover', label: 'استكشف الجزائر', icon: '🇩🇿' },
  { key: 'opportunities', label: 'استكشف التطوع', icon: '🤝' },
  { key: 'requests', label: 'طلباتي', icon: '📋' },
  { key: 'community', label: 'المجتمع', icon: '👥' },
  { key: 'network', label: 'الأصدقاء والجمعيات', icon: '🌐' },
  { key: 'messages', label: 'المحادثات', icon: '💬' },
  { key: 'notifications', label: 'الإشعارات', icon: '🔔' },
  { key: 'honor', label: 'لوحة الشرف', icon: '🏅' },
  { key: 'memory', label: 'ذاكرة التطوع', icon: '🖼️' },
  { key: 'favorites', label: 'المفضلة', icon: '♥' },
  { key: 'profile', label: 'ملفي الشخصي', icon: '👤' },
  { key: 'settings', label: 'الإعدادات', icon: '⚙️' },
  { key: 'ai', label: 'المساعد الذكي', icon: '✨' }
]

export default function DzAppShell({
  children,
  currentPage = 'login',
  onNavigate,
  isSuperAdmin = false,
  unreadNotifications = 0,
  unreadMessages = 0,
  userName = 'حسابي',
  userAvatarUrl = '',
  searchQuery = '',
  onSearchChange,
  lang = 'ar',
  onToggleLang,
  onSignOut
}) {
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false)
  const showNavigation = currentPage !== 'login'
  const showBanner = showNavigation && currentPage !== 'register'

  const navItems = isSuperAdmin
    ? [...BASE_NAV, { key: 'admin', label: 'تحكم المدير العام', icon: '🛡️' }]
    : BASE_NAV

  return (
    <div className="dz-app-shell" dir="rtl">

      {showBanner ? <DzPanoramaBanner /> : null}

      {showBanner ? (
        <div className="dz-global-search" dir="rtl">
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange?.(event.target.value)}
            placeholder={'\uD83D\uDD0D \u0627\u0628\u062d\u062b \u0639\u0646 \u062c\u0645\u0639\u064a\u0629\u060c \u0645\u062a\u0637\u0648\u0639 \u0623\u0648 \u0645\u0628\u0627\u062f\u0631\u0629...'}
            aria-label={'\u0627\u0644\u0628\u062d\u062b'}
          />
        </div>
      ) : null}

      {showNavigation ? (
        <nav className="dz-global-navigation" aria-label="التنقل الرئيسي">

          <button
            type="button"
            className="dz-global-profile-button"
            onClick={() => setProfileMenuOpen((open) => !open)}
            aria-label="القائمة الشخصية"
            aria-expanded={profileMenuOpen}
            aria-haspopup="true"
          >
            {userAvatarUrl ? (
              <img src={userAvatarUrl} alt={userName} />
            ) : (
              <span className="dz-global-profile-fallback">👤</span>
            )}

            <span className="dz-global-profile-name">{userName}</span>
          </button>

          {profileMenuOpen ? (
            <div
              className="dz-profile-dropdown"
              role="menu"
              aria-label="القائمة الشخصية"
              style={{
                display: 'grid',
                gap: '8px',
                padding: '12px',
                margin: '6px 0 12px',
                borderRadius: '12px',
                background: 'var(--dz-card-bg, #ffffff)',
                border: '1px solid rgba(0,0,0,0.12)',
                boxShadow: '0 6px 20px rgba(0,0,0,0.12)',
                position: 'relative',
                zIndex: 20
              }}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileMenuOpen(false)
                  onNavigate?.('profile')
                }}
                style={{ width: '100%', padding: '10px', cursor: 'pointer' }}
              >
                👤 ملفي الشخصي
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileMenuOpen(false)
                  onNavigate?.('settings')
                }}
                style={{ width: '100%', padding: '10px', cursor: 'pointer' }}
              >
                ⚙️ الإعدادات
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileMenuOpen(false)
                  onSignOut?.()
                }}
                style={{
                  width: '100%',
                  padding: '10px',
                  cursor: 'pointer',
                  color: '#b42318'
                }}
              >
                🚪 تسجيل الخروج
              </button>
            </div>
          ) : null}

          {navItems.map((item) => {
            const badge =
              item.key === 'messages'
                ? unreadMessages
                : item.key === 'notifications'
                  ? unreadNotifications
                  : 0

            return (
              <button
                key={item.key}
                type="button"
                className={
                  'dz-global-nav-button' +
                  (currentPage === item.key ? ' is-active' : '')
                }
                onClick={() => onNavigate?.(item.key)}
                aria-current={currentPage === item.key ? 'page' : undefined}
              >
                <span className="dz-global-nav-icon">{item.icon}</span>
                <span>{item.label}</span>

                {badge > 0 ? (
                  <span className="dz-global-nav-badge">{badge}</span>
                ) : null}
              </button>
            )
          })}
          <button
            type="button"
            className="dz-global-nav-button dz-global-language-button"
            onClick={() => onToggleLang?.()}
            aria-label="Change language"
          >
            <span className="dz-global-nav-icon">🌐</span>
            <span>{lang === 'ar' ? 'العربية' : 'Français'}</span>
          </button>        </nav>
      ) : null}

      <main className="dz-app-canvas">
        {children}
      </main>

    </div>
  )
}