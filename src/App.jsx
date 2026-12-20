import { useState, useEffect, lazy, Suspense } from 'react'
import './App.css'
import { supabase } from './supabase'
import DzAppShell from './components/DzAppShell'
import DzMainHomeDashboard from './components/DzMainHomeDashboard'
import DzIndependentPages from './components/DzIndependentPages'
const DiscoverAlgeria = lazy(() => import('./DiscoverAlgeria.jsx'));
import DzImageLoginOverlay from './components/DzImageLoginOverlay'
import { useLivePlatformStats } from './components/useLivePlatformStats'
import './components/DzAppShell.css'
import './components/DzMainHomeDashboard.css'
import './components/DzIndependentPages.css'
import './components/DzImageLoginOverlay.css'

const STORAGE_SESSION_KEY = 'dz_motatawi_session_v1'
const STORAGE_PAGE_KEY = 'dz_motatawi_page_v1'

function loadSavedSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function saveSessionState(payload) {
  try {
    if (!payload) {
      window.localStorage.removeItem(STORAGE_SESSION_KEY)
    } else {
      window.localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(payload))
    }
  } catch { /* ignored */ }
}

function loadSavedPage(hasSavedAuth) {
  try {
    const saved = window.localStorage.getItem(STORAGE_PAGE_KEY)
    if (saved && saved !== 'login') {
      return saved
    }
    return hasSavedAuth ? 'home' : 'login'
  } catch {
    return hasSavedAuth ? 'home' : 'login'
  }
}

/* eslint-disable-next-line react-refresh/only-export-components */
export function normalizePageKey(rawKey) {
  const k = String(rawKey || 'home').trim().toLowerCase()
  if (k === 'discover' || k === 'discover-algeria') return 'discover'
  if (k === 'home' || k === 'dashboard' || k === 'الرئيسية') return 'home'
  if (k === 'opportunities' || k === 'opps' || k === 'فرص التطوع') return 'opportunities'
  if (k === 'requests' || k === 'my-requests' || k === 'طلباتي') return 'requests'
  if (k === 'memory' || k === 'ذاكرة التطوع') return 'memory'
  if (k === 'favorites' || k === 'المفضلة') return 'favorites'
  if (k === 'community' || k === 'posts' || k === 'المجتمع' || k === 'المجتمع التطوعي') return 'community'
  if (k === 'network' || k === 'friends' || k === 'الشبكة والأصدقاء') return 'network'
  if (k === 'messages' || k === 'chat' || k === 'الرسائل' || k === 'المحادثات') return 'messages'
  if (k === 'notifications' || k === 'alerts' || k === 'الإشعارات') return 'notifications'
  if (k === 'honor' || k === 'leaderboard' || k === 'لوحة الشرف') return 'honor'
  if (k === 'profile' || k === 'الملف الشخصي') return 'profile'
  if (k === 'settings' || k === 'account' || k === 'الإعدادات' || k === 'إدارة الحساب') return 'settings'
  if (k === 'ai' || k === 'assistant' || k === 'الذكاء الاصطناعي') return 'ai'
  if (k === 'admin' || k === 'admin-dashboard' || k === 'تحكم المدير العام') return 'admin'
  if (k === 'login' || k === 'تسجيل الدخول') return 'login'
  if (k === 'register' || k === 'إنشاء حساب') return 'register'
  return k || 'home'
}

export default function App() {
  const initialSaved = loadSavedSession()
  const [session, setSession] = useState(initialSaved?.session || null)
  const [profile, setProfile] = useState(initialSaved?.profile || null)
  const [currentPage, setCurrentPage] = useState(() =>
    normalizePageKey(loadSavedPage(Boolean(initialSaved?.session || initialSaved?.profile)))
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [lang, setLang] = useState('ar')
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false)
  const [isSuperAdmin, setIsSuperAdmin] = useState(false)

  const effectiveIsPlatformAdmin = Boolean(session?.user?.id && supabase?.rpc && isPlatformAdmin)
  const effectiveIsSuperAdmin = Boolean(session?.user?.id && supabase?.rpc && isSuperAdmin)
  const navigateTo = (pageKey) => {
    const nextKey = normalizePageKey(pageKey)
    setCurrentPage(nextKey)
    try {
      window.localStorage.setItem(STORAGE_PAGE_KEY, nextKey)
    } catch { /* ignored */ }
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PAGE_KEY, currentPage || 'home')
    } catch { /* ignored */ }
  }, [currentPage])

  useEffect(() => {
    let active = true
    const syncSupabaseSession = async () => {
      try {
        if (supabase && supabase.auth && typeof supabase.auth.getSession === 'function') {
          const { data } = await supabase.auth.getSession()
          if (!active) return
          if (data?.session?.user) {
            const supaUser = data.session.user
            const restoredProfile = {
              id: supaUser.id,
              full_name:
                supaUser.user_metadata?.full_name ||
                supaUser.email ||
                '\u0639\u0628\u062f \u0627\u0644\u0628\u0627\u0633\u0637',
              email: supaUser.email || '',
              avatar_url: supaUser.user_metadata?.avatar_url || '',
              role: supaUser.user_metadata?.role || 'volunteer'
            }
            setSession(data.session)
            setProfile(restoredProfile)
            saveSessionState({ session: data.session, profile: restoredProfile })
            setCurrentPage((prev) => (prev === 'login' ? 'home' : prev))
          }
        }
      } catch { /* ignored */ }
    }
    syncSupabaseSession()
    return () => {
      active = false
    }
  }, [])

  const liveStats = useLivePlatformStats(supabase, session?.user?.id)

  useEffect(() => {
    let active = true
    if (!session?.user?.id || !supabase?.rpc) { return undefined }
    Promise.all([supabase.rpc('is_platform_admin'), supabase.rpc('is_super_admin')])
      .then(([adminResult, superResult]) => {
        if (!active) return
        setIsPlatformAdmin(!adminResult.error && adminResult.data === true)
        setIsSuperAdmin(!superResult.error && superResult.data === true)
      })
      .catch(() => { if (active) { setIsPlatformAdmin(false); setIsSuperAdmin(false) } })
    return () => { active = false }
  }, [session?.user?.id])

  const handleLoginSuccess = (authPayload) => {
    const nextSession = authPayload && authPayload.session ? authPayload.session : null
    const nextProfile = authPayload && authPayload.session
      ? {
          id: authPayload.session.user?.id || 'auth-user',
          full_name:
            authPayload.session.user?.user_metadata?.full_name ||
            authPayload.session.user?.email ||
            '\u0639\u0628\u062f \u0627\u0644\u0628\u0627\u0633\u0637',
          avatar_url: authPayload.session.user?.user_metadata?.avatar_url || '',
          role: authPayload.session.user?.user_metadata?.role || 'volunteer',
          ...(authPayload.profile || {})
        }
      : authPayload && authPayload.profile
        ? authPayload.profile
        : {
            id: 'member-session',
            full_name: '\u0639\u0628\u062f \u0627\u0644\u0628\u0627\u0633\u0637',
            role: 'volunteer'
          }

    setSession(nextSession)
    setProfile(nextProfile)
    saveSessionState({ session: nextSession, profile: nextProfile })
    if (typeof liveStats.refreshStats === 'function') {
      liveStats.refreshStats()
    }
    navigateTo('home')
  }

  const handleGuestEnter = () => {
    const guestProfile = {
      id: 'guest-mode',
      full_name: '\u0632\u0627\u0626\u0631',
      role: 'guest'
    }
    setSession(null)
    setProfile(guestProfile)
    saveSessionState({ session: null, profile: guestProfile })
    navigateTo('home')
  }

  const handleSignOut = async () => {
    try {
      if (supabase && supabase.auth && supabase.auth.signOut) {
        await supabase.auth.signOut()
      }
    } catch { /* ignored */ }
    setSession(null)
    setProfile(null)
    saveSessionState(null)
    try {
      window.localStorage.removeItem(STORAGE_PAGE_KEY)
    } catch { /* ignored */ }
    setCurrentPage('login')
  }

  // A guest profile is presentation state, not an authenticated Supabase user.
  const isAuthenticated = Boolean(session?.user?.id)
  const activeUserName = isAuthenticated
    ? (profile?.full_name || session?.user?.user_metadata?.full_name || session?.user?.email || '\u0639\u0628\u062f \u0627\u0644\u0628\u0627\u0633\u0637')
    : '\u0632\u0627\u0626\u0631'
  const activeUserAvatar =
    profile?.avatar_url || session?.user?.user_metadata?.avatar_url || ''

  const sharedProps = {
    session,
    user: session?.user || profile || null,
    profile,
    setProfile,
    searchQuery,
    ar: lang === 'ar',
    lang,
    onBack: () => navigateTo(isAuthenticated ? 'home' : 'login'),
    onClose: () => navigateTo(isAuthenticated ? 'home' : 'login'),
    setActiveTab: (key) => navigateTo(key),
    onLoginSuccess: handleLoginSuccess,
    onGuestEnter: handleGuestEnter,
    onSignOut: handleSignOut,
    effectiveIsPlatformAdmin,
    effectiveIsSuperAdmin,
    liveStats
  }

  return (
    <DzAppShell
      currentPage={currentPage}
      onNavigate={(pageKey) => navigateTo(pageKey)}
      onSignOut={handleSignOut}
      effectiveIsSuperAdmin={effectiveIsSuperAdmin}
      unreadNotifications={liveStats.unreadNotifications}
      unreadMessages={liveStats.unreadMessages}
      userName={activeUserName}
      userAvatarUrl={activeUserAvatar}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      lang={lang}
      onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'fr' : 'ar'))}
    >
      {currentPage === 'login' ? (
        <DzImageLoginOverlay
          onLoginSuccess={handleLoginSuccess}
          onVolunteerRegisterClick={() => navigateTo('register')}
          onAssociationClick={() => navigateTo('register')}
          onGuestEnter={handleGuestEnter}
        />
      ) : currentPage === 'home' ? (
        <DzMainHomeDashboard
          onSelectTab={(tabKey) => navigateTo(tabKey)}
          onNavigate={(tabKey) => navigateTo(tabKey)}
          onOpenLogin={() => navigateTo('login')}
          onOpenRegister={() => navigateTo('register')}
          onLogout={handleSignOut}
          onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'fr' : 'ar'))}
          lang={lang}
          searchQuery={searchQuery}
          userName={activeUserName}
          userAvatarUrl={activeUserAvatar}
          liveStats={liveStats}
          user={session?.user || profile}
          profile={profile}
          isAuthenticated={isAuthenticated}
        />
      ) : currentPage === 'discover' ? (
        <Suspense fallback={<div className="loading-state">جاري التحميل...</div>}><DiscoverAlgeria ar={lang === 'ar'} /></Suspense>
      ) : (
        <DzIndependentPages
          key={currentPage}
          activeTab={currentPage}
          page={currentPage}
          searchQuery={searchQuery}
          userName={activeUserName}
          onBackHome={() => navigateTo('home')}
          onNavigate={(nextPage) => navigateTo(nextPage)}
          sharedProps={{
            ...sharedProps,
            supabase,
            session,
            profile,
            setProfile,
            onLoginSubmit: handleLoginSuccess
          }}
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'fr' : 'ar'))}
        />
      )}
    </DzAppShell>
  )
}
