import React, { useState, useEffect } from 'react'
import ExternalImage from './ExternalImage'
import { DZ_CURATED_EXTERNAL_IMAGES } from './externalImageUtils'
import { normalizeOnlineMediaItem, sanitizeOnlineUrl } from './externalMediaUrlUtils'
import MessagesCenter from './MessagesCenter'
import AdminDashboard from '../AdminDashboard'
import PeopleDirectory from '../PeopleDirectory'
import AIAssistant from './AIAssistant'
import Profile from '../Profile'
import RewardsStore from './RewardsStore'
import { supabase } from '../supabase'
import AdminApplicationsPanel from './AdminApplicationsPanel'

const STORAGE_PROFILE_KEY = 'dz_motatawi_saved_profile_v1'
const STORAGE_SESSION_KEY = 'dz_motatawi_session_v1'

const INTEREST_OPTIONS = [
  '\u0627\u0644\u0628\u064a\u0626\u0629 \u0648\u0627\u0644\u062a\u0634\u062c\u064a\u0631',
  '\u0627\u0644\u062a\u0636\u0627\u0645\u0646 \u0648\u0627\u0644\u0625\u063a\u0627\u062b\u0629',
  '\u0627\u0644\u0634\u0628\u0627\u0628 \u0648\u0627\u0644\u062a\u0639\u0644\u064a\u0645',
  '\u0627\u0644\u0635\u062d\u0629 \u0648\u0627\u0644\u0645\u062c\u062a\u0645\u0639'
]

const SIDEBAR_ITEMS = [
  { key: 'home', label: '\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629', icon: '\uD83C\uDFE0' },
  { key: 'opportunities', label: '\u0641\u0631\u0635 \u0627\u0644\u062a\u0637\u0648\u0639', icon: '\uD83E\uDD1D' },
  { key: 'community', label: '\u0627\u0644\u0645\u062c\u062a\u0645\u0639 \u0627\u0644\u062a\u0637\u0648\u0639\u064a', icon: '\uD83D\uDC65' },
  { key: 'requests', label: '\u0637\u0644\u0628\u0627\u062a\u064a', icon: '\uD83D\uDCCB' },
  { key: 'profile', label: '\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062e\u0635\u064a', icon: '\uD83D\uDC64' },
  { key: 'rewards', label: 'متجر المكافآت', icon: '🎁' },
  { key: 'messages', label: '\u0627\u0644\u0645\u062d\u0627\u062f\u062b\u0627\u062a', icon: '\uD83D\uDCAC' },
  { key: 'memory', label: '\u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u062a\u0637\u0648\u0639', icon: '\uD83D\uDDBC\uFE0F' },
  { key: 'settings', label: '\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u062d\u0633\u0627\u0628', icon: '\u2699\uFE0F' }
]

const QUICK_PILLARS = [
  { key: 'network', label: '\u0627\u0644\u062c\u0645\u0639\u064a\u0627\u062a', icon: '\uD83D\uDC65', color: '#1e56a0' },
  { key: 'network', label: '\u0627\u0644\u0645\u062a\u0637\u0648\u0639\u0648\u0646', icon: '\uD83E\uDD1D', color: '#1b6b46' },
  { key: 'opportunities', label: '\u0627\u0644\u0641\u0639\u0627\u0644\u064a\u0627\u062a', icon: '\uD83D\uDCC5', color: '#d97706' },
  { key: 'memory', label: '\u0645\u0639\u0631\u0636 \u0627\u0644\u0630\u0627\u0643\u0631\u0629', icon: '\uD83D\uDDBC\uFE0F', color: '#0f2544' }
]


const FRIENDS_LIST = [
  { id: 'fr-1', name: '\u0623\u0645\u064a\u0646 \u0628\u0646 \u0639\u0644\u064a', wilaya: '\u0627\u0644\u062c\u0632\u0627\u0626\u0631', role: '\u0645\u062a\u0637\u0648\u0639 \u0628\u064a\u0626\u064a', connected: true },
  { id: 'fr-2', name: '\u064a\u0627\u0633\u0645\u064a\u0646 \u0645\u0646\u0635\u0648\u0631\u064a', wilaya: '\u0648\u0647\u0631\u0627\u0646', role: '\u0645\u0646\u0633\u0642\u0629 \u062a\u0636\u0627\u0645\u0646', connected: true },
  { id: 'fr-3', name: '\u0628\u0644\u0627\u0644 \u0639\u0628\u062f\u064a', wilaya: '\u0623\u0648\u0644\u0627\u062f \u062c\u0644\u0627\u0644', role: '\u0645\u062a\u0637\u0648\u0639 \u0645\u064a\u062f\u0627\u0646\u064a', connected: false }
]

function loadStoredProfile(fallbackName) {
  try {
    const raw = window.localStorage.getItem(STORAGE_PROFILE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        fullName: parsed.fullName || fallbackName || '\u0639\u0628\u062f \u0627\u0644\u0628\u0627\u0633\u0637',
        wilaya: parsed.wilaya || '\u0623\u0648\u0644\u0627\u062f \u062c\u0644\u0627\u0644',
        role: parsed.role || '\u0645\u062a\u0637\u0648\u0639 \u0645\u064a\u062f\u0627\u0646\u064a',
        phone: parsed.phone || '',
        avatarUrl: parsed.avatarUrl || '',
        bio: parsed.bio || '\u0645\u0633\u0627\u0647\u0645 \u0641\u064a \u0627\u0644\u0645\u0628\u0627\u062f\u0631\u0627\u062a \u0627\u0644\u062a\u0637\u0648\u0639\u064a\u0629 \u0648\u0627\u0644\u0645\u062c\u062a\u0645\u0639\u064a\u0629.',
        notificationsEnabled: parsed.notificationsEnabled !== false,
        interests: Array.isArray(parsed.interests) && parsed.interests.length > 0
          ? parsed.interests
          : [INTEREST_OPTIONS[0], INTEREST_OPTIONS[1]],
        lastSavedAt: parsed.lastSavedAt || ''
      }
    }
  } catch (_) {}

  return {
    fullName: fallbackName || '\u0639\u0628\u062f \u0627\u0644\u0628\u0627\u0633\u0637',
    wilaya: '\u0623\u0648\u0644\u0627\u062f \u062c\u0644\u0627\u0644',
    role: '\u0645\u062a\u0637\u0648\u0639 \u0645\u064a\u062f\u0627\u0646\u064a',
    phone: '',
    avatarUrl: '',
    bio: '\u0645\u0633\u0627\u0647\u0645 \u0641\u064a \u0627\u0644\u0645\u0628\u0627\u062f\u0631\u0627\u062a \u0627\u0644\u062a\u0637\u0648\u0639\u064a\u0629 \u0648\u0627\u0644\u0645\u062c\u062a\u0645\u0639\u064a\u0629.',
    notificationsEnabled: true,
    interests: [INTEREST_OPTIONS[0], INTEREST_OPTIONS[1]],
    lastSavedAt: ''
  }
}

export default function DzIndependentPages({
  activeTab = 'home',
  searchQuery = '',
  userName = '\u0639\u0628\u062f \u0627\u0644\u0628\u0627\u0633\u0637',
  onBackHome,
  onNavigate,
  sharedProps = {}
}) {
  const tab = String(activeTab || 'home').trim().toLowerCase()
  const profileUser = sharedProps.user || sharedProps.session?.user || null
  const profileUserId = profileUser?.id || sharedProps.profile?.id || ''

  const [databaseProfile, setDatabaseProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileLoadError, setProfileLoadError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadDatabaseProfile() {
      if (tab !== 'profile') return

      if (!profileUserId) {
        setDatabaseProfile(null)
        setProfileLoadError(
          '\u064a\u062c\u0628 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644 \u0623\u0648\u0644\u0627\u064b.'
        )
        return
      }

      setProfileLoading(true)
      setProfileLoadError('')
      setDatabaseProfile(null)

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', profileUserId)
          .maybeSingle()

        if (error) throw error

        if (!cancelled) {
          if (data) {
            setDatabaseProfile(data)
          } else {
            setProfileLoadError(
              '\u0644\u0645 \u064a\u062a\u0645 \u0627\u0644\u0639\u062b\u0648\u0631 \u0639\u0644\u0649 \u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062e\u0635\u064a.'
            )
          }
        }
      } catch (error) {
        console.error('Profile loading error:', error)

        if (!cancelled) {
          setProfileLoadError(error.message || 'Could not load profile.')
        }
      } finally {
        if (!cancelled) {
          setProfileLoading(false)
        }
      }
    }

    loadDatabaseProfile()

    return () => {
      cancelled = true
    }
  }, [tab, profileUserId])
  useEffect(() => {
    let cancelled = false

    async function loadMyApplications() {
      if (tab !== 'requests') return

      if (!profileUserId) {
        setMyApplications([])
        setApplicationsError('يرجى تسجيل الدخول أولاً.')
        return
      }

      setApplicationsLoading(true)
      setApplicationsError('')

      try {
        const { data, error } = await supabase
          .from('applications')
          .select('id, opportunity_id, status, created_at, volunteer_name')
          .eq('volunteer_id', String(profileUserId))
          .order('created_at', { ascending: false })

        if (error) throw error

        const ids = [...new Set((data || []).map(a => a.opportunity_id).filter(Boolean))]
        let opps = []

        if (ids.length) {
          const { data: oppData, error: oppError } = await supabase
            .from('opportunities')
            .select('id, title, wilaya, date, activity_date')
            .in('id', ids)

          if (oppError) throw oppError
          opps = oppData || []
        }

        const byId = Object.fromEntries(opps.map(o => [String(o.id), o]))
        const rows = (data || []).map(a => ({
          ...a,
          opportunity: byId[String(a.opportunity_id)] || null
        }))

        if (!cancelled) setMyApplications(rows)
      } catch (err) {
        if (!cancelled) setApplicationsError(err.message || 'تعذر تحميل الطلبات.')
      } finally {
        if (!cancelled) setApplicationsLoading(false)
      }
    }

    loadMyApplications()
    return () => { cancelled = true }
  }, [tab, profileUserId])

  const statsSource = sharedProps.liveStats || {}
  const statValue = (value) => statsSource.loading ? '…' : Number(value || 0).toLocaleString('en-US')
  const statCards = [
    { key: 'opportunities', value: statValue(statsSource.opportunitiesCount), label: 'فرصة تطوعية', icon: '📢' },
    { key: 'network', value: statValue(statsSource.associationsCount), label: 'جمعية معتمدة', icon: '🏢' },
    { key: 'requests', value: statValue(statsSource.requestsCount), label: 'طلب تطوع', icon: '❤️' },
    { key: 'community', value: statValue(statsSource.membersCount), label: 'عضو في المجتمع', icon: '👥' }
  ]
  const [statusMsg, setStatusMsg] = useState('')
  const [myApplications, setMyApplications] = useState([])
  const [applicationsLoading, setApplicationsLoading] = useState(false)
  const [applicationsError, setApplicationsError] = useState('')
  const [localSearch, setLocalSearch] = useState(searchQuery || '')
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dz_motatawi_favorites_v1') || '{}')
    } catch {
      return {}
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('dz_motatawi_favorites_v1', JSON.stringify(favorites))
    } catch (error) {
      console.error('Favorites storage error:', error)
    }
  }, [favorites])

  useEffect(() => {
    if (typeof searchQuery === 'string') setLocalSearch(searchQuery)
  }, [searchQuery])

  const initialProfile = loadStoredProfile(userName)
  const [profileName, setProfileName] = useState(initialProfile.fullName)
  const [profileWilaya, setProfileWilaya] = useState(initialProfile.wilaya)
  const [profileRole, setProfileRole] = useState(initialProfile.role)
  const [profilePhone, setProfilePhone] = useState(initialProfile.phone)
  const [profileAvatarUrl, setProfileAvatarUrl] = useState(initialProfile.avatarUrl)
  const [profileBio, setProfileBio] = useState(initialProfile.bio)
  const [notificationsEnabled, setNotificationsEnabled] = useState(initialProfile.notificationsEnabled)
  const [selectedInterests, setSelectedInterests] = useState(initialProfile.interests)
  const [lastSavedAt, setLastSavedAt] = useState(initialProfile.lastSavedAt)

  useEffect(() => {
    if (userName && !window.localStorage.getItem(STORAGE_PROFILE_KEY)) {
      setProfileName(userName)
    }
  }, [userName])

  const [friends, setFriends] = useState(FRIENDS_LIST)

  const [postTextInput, setPostTextInput] = useState('')
  const [mediaUrlInput, setMediaUrlInput] = useState('')
  const [communityPosts, setCommunityPosts] = useState([
    {
      id: 'c-post-1',
      author: '\u0645\u0646\u0635\u0629 \u0645\u062a\u0637\u0648\u0639 DZ',
      timeAgo: '\u0645\u0646\u0630 \u0633\u0627\u0639\u0629',
      text: '\u0645\u0639\u0627\u064b.. \u0646\u0632\u0631\u0639 \u0627\u0644\u0623\u0645\u0644 \u0641\u064a \u0645\u062c\u062a\u0645\u0639\u0646\u0627 \uD83D\uDC9A',
      mediaUrl: DZ_CURATED_EXTERNAL_IMAGES.volunteerTree[0],
      mediaKind: 'image',
      likes: 0,
      comments: 0,
      shares: 0
    }
  ])

  const [oppTitleInput, setOppTitleInput] = useState('')
  const [oppWilayaInput, setOppWilayaInput] = useState('')
  const [oppDateInput, setOppDateInput] = useState('2026/12/15')
  const [oppTagInput, setOppTagInput] = useState('\u0628\u064a\u0626\u0629')
  const [oppDescInput, setOppDescInput] = useState('')
  const [oppMediaInput, setOppMediaInput] = useState('')
  const [joinedOpps, setJoinedOpps] = useState({})
  const [opportunities, setOpportunities] = useState([
    {
      id: 'opp-1',
      title: '\u062d\u0645\u0644\u0629 \u062a\u0634\u062c\u064a\u0631 \u0627\u0644\u0645\u062f\u064a\u0646\u0629',
      wilaya: '\u0627\u0644\u062c\u0632\u0627\u0626\u0631 \u0627\u0644\u0639\u0627\u0635\u0645\u0629',
      date: '2026/12/15',
      tag: '\u0628\u064a\u0626\u0629',
      tagColor: '#1b6b46',
      desc: '\u0644\u0644\u0645\u0633\u0627\u0647\u0645\u0629 \u0641\u064a \u062d\u0645\u0644\u0629 \u0627\u0644\u062a\u0634\u062c\u064a\u0631 \u0648\u062d\u0645\u0627\u064a\u0629 \u0627\u0644\u0628\u064a\u0626\u0629...',
      mediaUrl: DZ_CURATED_EXTERNAL_IMAGES.volunteerTree[0],
      mediaKind: 'image'
    },
    {
      id: 'opp-2',
      title: '\u0645\u0633\u0627\u0639\u062f\u0629 \u0627\u0644\u0639\u0627\u0626\u0644\u0627\u062a \u0627\u0644\u0645\u062d\u062a\u0627\u062c\u0629',
      wilaya: '\u0648\u0647\u0631\u0627\u0646',
      date: '2026/12/20',
      tag: '\u0625\u063a\u0627\u062b\u0629',
      tagColor: '#dc2626',
      desc: '\u0644\u0644\u0645\u0633\u0627\u0631\u0643\u0629 \u0641\u064a \u062a\u0648\u0632\u064a\u0639 \u0627\u0644\u0645\u0633\u0627\u0639\u062f\u0627\u062a \u0639\u0644\u0649 \u0627\u0644\u0639\u0627\u0626\u0644\u0627\u062a...',
      mediaUrl: DZ_CURATED_EXTERNAL_IMAGES.communityAid[0],
      mediaKind: 'image'
    },
    {
      id: 'opp-3',
      title: '\u062f\u0648\u0631\u0629 \u062a\u0643\u0648\u064a\u0646\u064a\u0629 \u0644\u0644\u0645\u062a\u0637\u0648\u0639\u064a\u0646',
      wilaya: '\u0623\u0648\u0644\u0627\u062f \u062c\u0644\u0627\u0644',
      date: '2026/12/08',
      tag: '\u062a\u0646\u0645\u064a\u0629',
      tagColor: '#0284c7',
      desc: '\u062a\u062f\u0631\u064a\u0628 \u0645\u064a\u062f\u0627\u0646\u064a \u0644\u062a\u0646\u0633\u064a\u0642 \u0627\u0644\u0645\u0628\u0627\u062f\u0631\u0627\u062a \u0648\u0627\u0644\u0625\u0633\u0639\u0627\u0641 \u0627\u0644\u0645\u062c\u062a\u0645\u0639\u064a...',
      mediaUrl: DZ_CURATED_EXTERNAL_IMAGES.algeriaNature[0],
      mediaKind: 'image'
    }
  ])

  const [selectedChat, setSelectedChat] = useState('\u0641\u0631\u064a\u0642 \u0627\u0644\u062a\u0646\u0633\u064a\u0642 \u0627\u0644\u0645\u064a\u062f\u0627\u0646\u064a')
  const [messageInput, setMessageInput] = useState('')
  const [messagesLog, setMessagesLog] = useState([
    { id: 'm-1', sender: '\u0641\u0631\u064a\u0642 \u0627\u0644\u062a\u0646\u0633\u064a\u0642 \u0627\u0644\u0645\u064a\u062f\u0627\u0646\u064a', text: '\u0623\u0647\u0644\u0627\u064b \u0628\u0643! \u0647\u0644 \u0623\u0646\u062a \u0645\u0633\u062a\u0639\u062f \u0644\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0641\u064a \u0627\u0644\u0645\u0628\u0627\u062f\u0631\u0629 \u0627\u0644\u0642\u0627\u062f\u0645\u0629\u061f', time: '\u0627\u0644\u064a\u0648\u0645' }
  ])

  const goPage = (key) => {
    setStatusMsg('')
    if (key === 'home' && typeof onBackHome === 'function') {
      onBackHome()
      return
    }
    if (typeof onNavigate === 'function') {
      onNavigate(key)
    }
  }

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((item) => item !== interest) : [...prev, interest]
    )
  }

  const handleSaveProfile = (e) => {
    e.preventDefault()
    const cleanName = profileName.trim() || userName || '\u0639\u0628\u062f \u0627\u0644\u0628\u0627\u0633\u0637'
    let safeAvatar = ''
    if (profileAvatarUrl.trim()) {
      const checkedUrl = sanitizeOnlineUrl(profileAvatarUrl.trim())
      if (!checkedUrl) {
        setStatusMsg('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0631\u0627\u0628\u0637 \u0635\u0648\u0631\u0629 \u0635\u0627\u0644\u062d \u064a\u0628\u062f\u0623 \u0628\u0640 https://')
        return
      }
      safeAvatar = checkedUrl
    }

    const nowText = new Date().toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' })
    const updatedProfileObj = {
      fullName: cleanName,
      wilaya: profileWilaya.trim() || '\u0623\u0648\u0644\u0627\u062f \u062c\u0644\u0627\u0644',
      role: profileRole.trim() || '\u0645\u062a\u0637\u0648\u0639 \u0645\u064a\u062f\u0627\u0646\u064a',
      phone: profilePhone.trim(),
      avatarUrl: safeAvatar,
      bio: profileBio.trim(),
      notificationsEnabled,
      interests: selectedInterests,
      lastSavedAt: nowText
    }

    setProfileName(cleanName)
    setProfileAvatarUrl(safeAvatar)
    setLastSavedAt(nowText)

    try {
      window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(updatedProfileObj))
      const existingSessionRaw = window.localStorage.getItem(STORAGE_SESSION_KEY)
      if (existingSessionRaw) {
        const parsedSession = JSON.parse(existingSessionRaw)
        parsedSession.profile = {
          ...(parsedSession.profile || {}),
          full_name: cleanName,
          avatar_url: safeAvatar || parsedSession.profile?.avatar_url || '',
          wilaya: updatedProfileObj.wilaya,
          role: updatedProfileObj.role
        }
        window.localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(parsedSession))
      }
    } catch (_) {}

    if (typeof sharedProps.setProfile === 'function') {
      sharedProps.setProfile((prev) => ({
        ...(prev || {}),
        full_name: cleanName,
        avatar_url: safeAvatar || prev?.avatar_url || '',
        wilaya: updatedProfileObj.wilaya,
        role: updatedProfileObj.role
      }))
    }

    setStatusMsg('\u062a\u0645 \u062d\u0641\u0638 \u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062e\u0635\u064a \u0628\u0646\u062c\u0627\u062d (' + nowText + ').')
  }

  const renderMedia = (url, kind, alt, heightClass = '165px') => {
    if (!url) return null
    if (kind === 'video') {
      return (
        <video
          src={url}
          controls
          playsInline
          preload="metadata"
          style={{ width: '100%', height: heightClass, objectFit: 'cover', borderRadius: '10px', background: '#000' }}
        />
      )
    }
    return (
      <ExternalImage
        src={url}
        fallbackUrls={[
          ...DZ_CURATED_EXTERNAL_IMAGES.volunteerTree,
          ...DZ_CURATED_EXTERNAL_IMAGES.communityAid,
          ...DZ_CURATED_EXTERNAL_IMAGES.algeriaNature
        ]}
        alt={alt}
        style={{ width: '100%', height: heightClass, objectFit: 'cover', borderRadius: '10px' }}
      />
    )
  }

  const handlePublishPost = (e) => {
    e.preventDefault()
    const text = postTextInput.trim() || '\u0645\u0639\u0627\u064b.. \u0646\u0632\u0631\u0639 \u0627\u0644\u0623\u0645\u0644 \u0641\u064a \u0645\u062c\u062a\u0645\u0639\u0646\u0627 \uD83D\uDC9A'
    let mediaUrl = DZ_CURATED_EXTERNAL_IMAGES.volunteerTree[0]
    let mediaKind = 'image'

    if (mediaUrlInput.trim()) {
      const checked = normalizeOnlineMediaItem(mediaUrlInput)
      if (!checked.ok) {
        setStatusMsg(checked.error)
        return
      }
      mediaUrl = checked.url
      mediaKind = checked.kind
    }

    setCommunityPosts((prev) => [
      {
        id: 'c-post-' + Date.now(),
        author: profileName || userName,
        timeAgo: '\u0627\u0644\u0622\u0646',
        text,
        mediaUrl,
        mediaKind,
        likes: 1,
        comments: 0,
        shares: 0
      },
      ...prev
    ])
    setPostTextInput('')
    setMediaUrlInput('')
    setStatusMsg('\u062a\u0645 \u0646\u0634\u0631 \u0627\u0644\u0645\u0646\u0634\u0648\u0631 \u0628\u0646\u062c\u0627\u062d.')
  }

  const handleAddOpportunity = (e) => {
    e.preventDefault()
    const title = oppTitleInput.trim()
    if (!title) {
      setStatusMsg('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0641\u0631\u0635\u0629.')
      return
    }
    let mediaUrl = DZ_CURATED_EXTERNAL_IMAGES.communityAid[0]
    let mediaKind = 'image'

    if (oppMediaInput.trim()) {
      const checked = normalizeOnlineMediaItem(oppMediaInput)
      if (!checked.ok) {
        setStatusMsg(checked.error)
        return
      }
      mediaUrl = checked.url
      mediaKind = checked.kind
    }

    const cleanTag = (oppTagInput || '\u0628\u064a\u0626\u0629').trim()
    const tagColor = cleanTag.includes('\u0625\u063a\u0627\u062b\u0629')
      ? '#dc2626'
      : cleanTag.includes('\u062a\u0646\u0645\u064a\u0629')
        ? '#0284c7'
        : '#1b6b46'

    setOpportunities((prev) => [
      {
        id: 'opp-' + Date.now(),
        title,
        wilaya: oppWilayaInput.trim() || '\u0627\u0644\u062c\u0632\u0627\u0626\u0631',
        date: oppDateInput.trim() || '2026/12/25',
        tag: cleanTag,
        tagColor,
        desc: oppDescInput.trim() || '\u0645\u0628\u0627\u062f\u0631\u0629 \u062a\u0637\u0648\u0639\u064a\u0629 \u0644\u062e\u062f\u0645\u0629 \u0627\u0644\u0645\u062c\u062a\u0645\u0639.',
        mediaUrl,
        mediaKind
      },
      ...prev
    ])
    setOppTitleInput('')
    setOppWilayaInput('')
    setOppDescInput('')
    setOppMediaInput('')
    setStatusMsg('\u062a\u0645\u062a \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u0641\u0631\u0635\u0629 \u0628\u0646\u062c\u0627\u062d.')
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    const clean = messageInput.trim()
    if (!clean) return
    setMessagesLog((prev) => [
      ...prev,
      { id: 'm-' + Date.now(), sender: profileName || userName, text: clean, time: '\u0627\u0644\u0622\u0646' }
    ])
    setMessageInput('')
    setStatusMsg('\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0625\u0644\u0649 ' + selectedChat)
  }

  const q = (localSearch || '').trim().toLowerCase()
  const filteredPosts = q
    ? communityPosts.filter((p) => (p.author + ' ' + p.text).toLowerCase().includes(q))
    : communityPosts
  const filteredOpps = q
    ? opportunities.filter((o) => (o.title + ' ' + o.wilaya + ' ' + o.tag).toLowerCase().includes(q))
    : opportunities

  const pageHeaderText = {
    home: '\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629 \u2014 \u0645\u0646\u0635\u0629 \u0645\u062a\u0637\u0648\u0639 DZ',
    opportunities: '\u0641\u0631\u0635 \u0627\u0644\u062a\u0637\u0648\u0639',
    community: '\u0627\u0644\u0645\u062c\u062a\u0645\u0639 \u0627\u0644\u062a\u0637\u0648\u0639\u064a',
    requests: '\u0637\u0644\u0628\u0627\u062a\u064a',
    profile: '\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062e\u0635\u064a',
    messages: '\u0627\u0644\u0645\u062d\u0627\u062f\u062b\u0627\u062a',
    memory: '\u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u062a\u0637\u0648\u0639',
    settings: '\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u062d\u0633\u0627\u0628',
    admin: 'تحكم المدير العام',
    network: '\u0627\u0644\u062c\u0645\u0639\u064a\u0627\u062a \u0648\u0627\u0644\u0645\u062a\u0637\u0648\u0639\u0648\u0646',
    favorites: '\u0627\u0644\u0645\u0641\u0636\u0644\u0629',
    ai: '\u0627\u0644\u0645\u0633\u0627\u0639\u062f \u0627\u0644\u0630\u0643\u064a',
    notifications: '\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a',
    honor: '\u0644\u0648\u062d\u0629 \u0627\u0644\u0634\u0631\u0641'
  }[tab] || '\u0645\u0646\u0635\u0629 \u0645\u062a\u0637\u0648\u0639 DZ'

  return (
    <div dir="rtl" data-active-section={tab} style={{ fontFamily: '"Cairo", "Tajawal", sans-serif' }}>
      {/* 4 Stats Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '10px',
          marginBottom: '12px'
        }}
      >
        {statCards.map((st) => (
          <button
            key={st.key}
            type="button"
            onClick={() => goPage(st.key)}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1.5px solid #d4af37',
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontFamily: 'inherit',
              cursor: 'pointer',
              boxShadow: '0 3px 10px rgba(15, 37, 68, 0.06)'
            }}
          >
            <span style={{ fontSize: '24px' }}>{st.icon}</span>
            <div style={{ textAlign: 'right' }}>
              <strong style={{ fontSize: '20px', fontWeight: 900, color: '#0f2544', display: 'block', lineHeight: 1.1 }}>
                {st.value}
              </strong>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>{st.label}</span>
            </div>
          </button>
        ))}
      </div>

      {/* 4 Quick Pillar Cards (الجمعيات، المتطوعون، الفعاليات، معرض الذاكرة) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
          gap: '10px',
          marginBottom: '12px'
        }}
      >
        {QUICK_PILLARS.map((pl) => (
          <button
            key={pl.label}
            type="button"
            onClick={() => goPage(pl.key)}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              border: '2px solid #d4af37',
              padding: '10px 8px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              fontFamily: 'inherit',
              cursor: 'pointer'
            }}
          >
            <span style={{ fontSize: '22px' }}>{pl.icon}</span>
            <strong style={{ fontSize: '13px', fontWeight: 800, color: pl.color }}>{pl.label}</strong>
          </button>
        ))}
      </div>

      {/* Main Content + Right Sidebar Layout */}
      <div className="dz-main-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Section Header */}
          <div
            style={{
              background: 'linear-gradient(90deg, #14532d 0%, #1b6b46 100%)',
              color: '#ffffff',
              borderRadius: '10px',
              padding: '9px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <strong style={{ fontSize: '15px', fontWeight: 900 }}>{pageHeaderText}</strong>
            {tab !== 'home' && typeof onBackHome === 'function' ? (
              <button
                type="button"
                onClick={() => goPage('home')}
                style={{
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  border: '1px solid #fde68a',
                  background: '#ffffff',
                  color: '#14532d',
                  fontFamily: 'inherit',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                {'← \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629'}
              </button>
            ) : null}
          </div>

          {statusMsg ? (
            <div
              style={{
                padding: '9px 14px',
                borderRadius: '10px',
                background: '#ecfdf5',
                border: '1px solid #10b981',
                color: '#065f46',
                fontSize: '12.5px',
                fontWeight: 800
              }}
            >
              {statusMsg}
            </div>
          ) : null}

          {tab === 'ai' ? (
            <AIAssistant userName={userName} />
          ) : tab === 'admin' ? (
            sharedProps.isSuperAdmin ? (
              <>
              <AdminDashboard user={sharedProps.session?.user || sharedProps.user} profile={sharedProps.profile} isSuperAdmin={true} ar={sharedProps.ar !== false} onBack={onBackHome} />
              <AdminApplicationsPanel />
            </>
            ) : (
              <div role="alert" style={{padding:18,background:'#fff5f4',borderRadius:12,color:'#9b2c2c'}}>{'هذه الصفحة مخصصة للمدير العام فقط.'}</div>
            )
          ) : tab === 'favorites' ? (
            <section style={{ background: '#ffffff', borderRadius: '14px', padding: '14px', display: 'grid', gap: '12px' }}>
              <h2 style={{ color: '#0f2544', margin: 0 }}>المفضلة</h2>
              {opportunities.filter((item) => favorites[item.id]).length > 0 ? (
                <div style={{ display: 'grid', gap: '10px' }}>
                  {opportunities.filter((item) => favorites[item.id]).map((item) => (
                    <article key={item.id} style={{ border: '1px solid #cbd5e1', borderRadius: '10px', padding: '12px' }}>
                      <strong>{item.title}</strong>
                      <p>{item.wilaya}</p>
                      <p>{item.desc}</p>
                      <button
                        type="button"
                        onClick={() => setFavorites((prev) => {
                          const next = { ...prev }
                          delete next[item.id]
                          return next
                        })}
                        style={{ padding: '7px 12px', border: 'none', borderRadius: '8px', background: '#e11d48', color: '#fff', cursor: 'pointer' }}
                      >
                        إزالة من المفضلة
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '25px' }}>
                  <p>لا توجد فرص محفوظة حالياً.</p>
                  <button type="button" onClick={() => goPage('opportunities')}>
                    استكشاف فرص التطوع
                  </button>
                </div>
              )}
            </section>
          ) : tab === 'profile' ? (
            profileLoading ? (
              <div style={{ padding: '35px', textAlign: 'center', background: '#ffffff', borderRadius: '14px' }}>
                {sharedProps.ar === false ? 'Loading profile...' : '\u062c\u0627\u0631\u064a \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062e\u0635\u064a...'}
              </div>
            ) : profileLoadError ? (
              <div role="alert" style={{ padding: '25px', textAlign: 'center', background: '#ffffff', border: '1px solid #fecaca', borderRadius: '14px', color: '#b91c1c' }}>
                {profileLoadError}
              </div>
            ) : databaseProfile ? (
              <Profile
                profile={databaseProfile}
                user={profileUser}
                ar={sharedProps.ar !== false}
                onProfileUpdated={(updatedProfile) => {
                  setDatabaseProfile(updatedProfile)

                  if (typeof sharedProps.setProfile === 'function') {
                    sharedProps.setProfile(updatedProfile)
                  }
                }}
              />
            ) : null
          ) : tab === 'rewards' ? (
            <RewardsStore userId={profileUserId} />
          ) : tab === 'settings' ? (
            <div style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #cbd5e1', padding: '14px', display: 'grid', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>
                <ExternalImage
                  src={profileAvatarUrl || DZ_CURATED_EXTERNAL_IMAGES.communityAid[0]}
                  fallbackUrls={DZ_CURATED_EXTERNAL_IMAGES.heroAlgiers}
                  alt={profileName}
                  style={{ width: '50px', height: '50px', borderRadius: '9999px', objectFit: 'cover', border: '2px solid #1b6b46' }}
                />
                <div>
                  <strong style={{ fontSize: '14.5px', color: '#0f2544', display: 'block' }}>{profileName}</strong>
                  <span style={{ fontSize: '12px', color: '#475569' }}>{profileRole + ' • ' + profileWilaya}</span>
                  {lastSavedAt ? <small style={{ display: 'block', fontSize: '11px', color: '#1b6b46', fontWeight: 700 }}>{'\u0622\u062e\u0631 \u062d\u0641\u0638: ' + lastSavedAt}</small> : null}
                </div>
              </div>

              <form onSubmit={handleSaveProfile} style={{ display: 'grid', gap: '9px' }}>
                <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder={'\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644'} style={{ padding: '8px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '9px' }}>
                  <input type="text" value={profileWilaya} onChange={(e) => setProfileWilaya(e.target.value)} placeholder={'\u0627\u0644\u0648\u0644\u0627\u064a\u0629'} style={{ padding: '8px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                  <input type="text" value={profileRole} onChange={(e) => setProfileRole(e.target.value)} placeholder={'\u0627\u0644\u0635\u0641\u0629 \u0627\u0644\u062a\u0637\u0648\u0639\u064a\u0629'} style={{ padding: '8px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                </div>
                <input type="text" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} placeholder={'\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641'} style={{ padding: '8px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                <input type="url" value={profileAvatarUrl} onChange={(e) => setProfileAvatarUrl(e.target.value)} placeholder={'\u0631\u0627\u0628\u0637 \u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u0644\u0634\u062e\u0635\u064a\u0629 https:// ...'} style={{ padding: '8px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                <textarea rows={2} value={profileBio} onChange={(e) => setProfileBio(e.target.value)} placeholder={'\u0646\u0628\u0630\u0629 \u062a\u0639\u0631\u064a\u0641\u064a\u0629'} style={{ padding: '8px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {INTEREST_OPTIONS.map((interest) => {
                    const active = selectedInterests.includes(interest)
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '999px',
                          border: active ? '1px solid #1b6b46' : '1px solid #cbd5e1',
                          background: active ? '#1b6b46' : '#f8fafc',
                          color: active ? '#ffffff' : '#0f2544',
                          fontFamily: 'inherit',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {active ? '✓ ' + interest : interest}
                      </button>
                    )
                  })}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 700, color: '#0f2544' }}>
                  <input type="checkbox" checked={notificationsEnabled} onChange={(e) => setNotificationsEnabled(e.target.checked)} />
                  <span>{'\u062a\u0641\u0639\u064a\u0644 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a'}</span>
                </label>
                <button type="submit" style={{ padding: '9px 14px', borderRadius: '9px', border: 'none', background: '#1b6b46', color: '#ffffff', fontFamily: 'inherit', fontWeight: 800, cursor: 'pointer' }}>
                  {'\u062d\u0641\u0638 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062e\u0635\u064a'}
                </button>
              </form>
            </div>
          ) : tab === 'opportunities' ? (
            <div style={{ display: 'grid', gap: '10px' }}>
              <form onSubmit={handleAddOpportunity} style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '12px', display: 'grid', gap: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
                  <input type="text" value={oppTitleInput} onChange={(e) => setOppTitleInput(e.target.value)} placeholder={'\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0641\u0631\u0635\u0629'} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                  <input type="text" value={oppWilayaInput} onChange={(e) => setOppWilayaInput(e.target.value)} placeholder={'\u0627\u0644\u0648\u0644\u0627\u064a\u0629'} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                  <input type="text" value={oppDateInput} onChange={(e) => setOppDateInput(e.target.value)} placeholder={'\u0627\u0644\u062a\u0627\u0631\u064a\u062e'} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                  <input type="text" value={oppTagInput} onChange={(e) => setOppTagInput(e.target.value)} placeholder={'\u0627\u0644\u062a\u0635\u0646\u064a\u0641 (\u0628\u064a\u0626\u0629 / \u0625\u063a\u0627\u062b\u0629 / \u062a\u0646\u0645\u064a\u0629)'} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                </div>
                <input type="text" value={oppDescInput} onChange={(e) => setOppDescInput(e.target.value)} placeholder={'\u0648\u0635\u0641 \u0645\u062e\u062a\u0635\u0631 \u0644\u0644\u0641\u0631\u0635\u0629'} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                <input type="url" value={oppMediaInput} onChange={(e) => setOppMediaInput(e.target.value)} placeholder={'\u0631\u0627\u0628\u0637 \u0635\u0648\u0631\u0629 \u0623\u0648 \u0641\u064a\u062f\u064a\u0648 https:// ...'} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                <button type="submit" style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#1b6b46', color: '#fff', fontFamily: 'inherit', fontWeight: 800, cursor: 'pointer' }}>{'\u0625\u0636\u0627\u0641\u0629 \u0641\u0631\u0635\u0629 \u062a\u0637\u0648\u0639\u064a\u0629'}</button>
              </form>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
                {filteredOpps.map((o) => (
                  <article key={o.id} style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div style={{ position: 'relative' }}>
                      {renderMedia(o.mediaUrl, o.mediaKind, o.title, '145px')}
                      <span style={{ position: 'absolute', top: '8px', right: '8px', background: o.tagColor || '#1b6b46', color: '#fff', borderRadius: '999px', padding: '2px 10px', fontSize: '11px', fontWeight: 800 }}>
                        {o.tag || '\u0628\u064a\u0626\u0629'}
                      </span>
                    </div>
                    <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <strong style={{ fontSize: '14.5px', color: '#0f2544' }}>{o.title}</strong>
                      <span style={{ fontSize: '12px', color: '#475569' }}>{o.date + ' \uD83D\uDCC5  |  📍 ' + o.wilaya}</span>
                      <p style={{ margin: '2px 0 6px', fontSize: '12px', color: '#334155' }}>{o.desc}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={async () => {
  if (!profileUserId) {
    setStatusMsg('يرجى تسجيل الدخول أولاً لتقديم طلب التطوع.')
    return
  }
  if (joinedOpps[o.id]) return
  try {
    const { data: existing, error: checkError } = await supabase
      .from('applications')
      .select('id')
      .eq('opportunity_id', String(o.id))
      .eq('volunteer_id', String(profileUserId))
      .maybeSingle()

    if (checkError) throw checkError

    if (existing) {
      setJoinedOpps((prev) => ({ ...prev, [o.id]: true }))
      setStatusMsg('سبق لك تقديم طلب لهذه الفرصة.')
      return
    }

    const { error } = await supabase.from('applications').insert({
      id: crypto.randomUUID(),
      opportunity_id: String(o.id),
      volunteer_id: String(profileUserId),
      volunteer_name: profileName || userName,
      status: 'pending'
    })

    if (error) throw error
    setJoinedOpps((prev) => ({ ...prev, [o.id]: true }))
    setStatusMsg('تم إرسال طلب التطوع بنجاح: ' + o.title)
  } catch (error) {
    console.error('Application error:', error)
    setStatusMsg('تعذر إرسال الطلب: ' + (error.message || 'حدث خطأ'))
  }
}}
                          style={{ padding: '5px 12px', borderRadius: '8px', border: 'none', background: joinedOpps[o.id] ? '#0f2544' : '#f59e0b', color: '#ffffff', fontFamily: 'inherit', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          {joinedOpps[o.id] ? '✓ \u062a\u0645 \u0627\u0644\u062a\u0642\u062f\u064a\u0645' : '▶ \u0627\u0644\u062a\u0637\u0648\u0639 \u0641\u064a \u0647\u0630\u0647 \u0627\u0644\u0641\u0631\u0635\u0629'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setFavorites((prev) => ({ ...prev, [o.id]: !prev[o.id] }))}
                          style={{ padding: '4px 8px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff1f2', color: '#e11d48', cursor: 'pointer', fontSize: '12px' }}
                        >
                          {favorites[o.id] ? '♥' : '♡'}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : tab === 'requests' ? (
            <section style={{ display: 'grid', gap: '12px' }}>
              {applicationsLoading ? (
                <p style={{ textAlign: 'center', padding: '25px' }}>جارٍ تحميل طلباتك...</p>
              ) : applicationsError ? (
                <p style={{ textAlign: 'center', padding: '25px', color: '#dc2626' }}>{applicationsError}</p>
              ) : myApplications.length === 0 ? (
                <div style={{ background: '#fff', borderRadius: '12px', padding: '30px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '35px' }}>📋</div>
                  <h3>لا توجد طلبات تطوع حتى الآن</h3>
                  <p>عندما تتقدم إلى فرصة تطوعية ستظهر هنا.</p>
                </div>
              ) : myApplications.map(a => {
                const status = String(a.status || 'pending').toLowerCase()
                const accepted = status === 'approved' || status === 'accepted'
                const rejected = status === 'rejected'
                const label = accepted ? 'مقبول' : rejected ? 'مرفوض' : status === 'pending' ? 'قيد المراجعة' : (a.status || 'غير محدد')
                const color = accepted ? '#15803d' : rejected ? '#dc2626' : '#d97706'

                return (
                  <article key={a.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'grid', gap: '8px' }}>
                    <strong style={{ color: '#0f2544', fontSize: '16px' }}>
                      {a.opportunity?.title || 'فرصة غير متاحة حالياً'}
                    </strong>
                    <span style={{ color: '#64748b', fontSize: '13px' }}>
                      {a.opportunity?.wilaya || ''} {a.opportunity?.date || a.opportunity?.activity_date || ''}
                    </span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <span style={{ fontSize: '13px', color: '#64748b' }}>
                        تاريخ التقديم: {a.created_at ? new Date(a.created_at).toLocaleDateString('ar-DZ') : 'غير محدد'}
                      </span>
                      <strong style={{ color, background: '#f1f5f9', padding: '6px 12px', borderRadius: '20px', fontSize: '13px' }}>
                        {label}
                      </strong>
                    </div>
                  </article>
                )
              })}
            </section>
          ) : tab === 'notifications' || tab === 'honor' ? (
            <section style={{ background: '#ffffff', borderRadius: '14px', padding: '24px', textAlign: 'center' }}>
              <h2>{tab === 'notifications' ? 'الإشعارات' : 'لوحة الشرف'}</h2>
              <p>هذه الصفحة جاهزة للربط بالخدمات الخاصة بها.</p>
              <button type="button" onClick={() => goPage('home')}>
                العودة إلى الرئيسية
              </button>
            </section>
          ) : tab === 'messages' ? (
            <MessagesCenter user={sharedProps.session?.user || sharedProps.user} ar={sharedProps.ar !== false} onFindPeople={() => goPage('network')} />
          ) : tab === 'network' ? (
            <PeopleDirectory user={sharedProps.session?.user || sharedProps.user} profile={sharedProps.profile} ar={sharedProps.ar !== false} />
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              <form onSubmit={handlePublishPost} style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '12px', display: 'grid', gap: '8px' }}>
                <input type="text" value={postTextInput} onChange={(e) => setPostTextInput(e.target.value)} placeholder={'\u0627\u0643\u062a\u0628 \u0645\u0646\u0634\u0648\u0631\u0627\u064b \u0641\u064a \u0627\u0644\u0645\u062c\u062a\u0645\u0639 \u0627\u0644\u062a\u0637\u0648\u0639\u064a...'} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                <input type="url" value={mediaUrlInput} onChange={(e) => setMediaUrlInput(e.target.value)} placeholder={'\u0631\u0627\u0628\u0637 \u0635\u0648\u0631\u0629 \u0623\u0648 \u0641\u064a\u062f\u064a\u0648 https:// ...'} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                <button type="submit" style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#1e56a0', color: '#fff', fontFamily: 'inherit', fontWeight: 800, cursor: 'pointer' }}>{'\u0646\u0634\u0631 \u0627\u0644\u0645\u0646\u0634\u0648\u0631'}</button>
              </form>

              {filteredPosts.map((post) => (
                <article key={post.id} style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', overflow: 'hidden' }}>
                  <div style={{ background: '#1e56a0', color: '#ffffff', padding: '7px 14px', fontSize: '14px', fontWeight: 800 }}>
                    {'📢 ' + (tab === 'memory' ? '\u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u062a\u0637\u0648\u0639' : '\u0623\u062d\u062f\u062b \u0627\u0644\u0645\u0646\u0634\u0648\u0631\u0627\u062a')}
                  </div>
                  <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ExternalImage
                        src={DZ_CURATED_EXTERNAL_IMAGES.communityAid[0]}
                        fallbackUrls={DZ_CURATED_EXTERNAL_IMAGES.heroAlgiers}
                        alt={post.author}
                        style={{ width: '36px', height: '36px', borderRadius: '9999px', objectFit: 'cover', border: '1.5px solid #1b6b46' }}
                      />
                      <div>
                        <strong style={{ fontSize: '13.5px', color: '#0f2544', display: 'block' }}>{post.author}</strong>
                        <span style={{ fontSize: '11.5px', color: '#64748b' }}>{post.timeAgo}</span>
                      </div>
                    </div>
                    <p style={{ margin: 0, fontSize: '13.5px', color: '#0f2544', fontWeight: 700 }}>{post.text}</p>
                    {renderMedia(post.mediaUrl, post.mediaKind, post.text, '220px')}
                    <div style={{ display: 'flex', justifyContent: 'space-around', borderTop: '1px solid #e2e8f0', paddingTop: '8px', fontSize: '12.5px', fontWeight: 700 }}>
                      <button type="button" onClick={() => setCommunityPosts((prev) => prev.map((it) => (it.id === post.id ? { ...it, comments: it.comments + 1 } : it)))} style={{ border: 'none', background: 'transparent', color: '#475569', fontFamily: 'inherit', cursor: 'pointer' }}>{'💬 ' + post.comments}</button>
                      <button type="button" onClick={() => setCommunityPosts((prev) => prev.map((it) => (it.id === post.id ? { ...it, shares: it.shares + 1 } : it)))} style={{ border: 'none', background: 'transparent', color: '#475569', fontFamily: 'inherit', cursor: 'pointer' }}>{'🔁 ' + post.shares}</button>
                      <button type="button" onClick={() => setCommunityPosts((prev) => prev.map((it) => (it.id === post.id ? { ...it, likes: it.likes + 1 } : it)))} style={{ border: 'none', background: 'transparent', color: '#e11d48', fontFamily: 'inherit', fontWeight: 800, cursor: 'pointer' }}>{'❤️ ' + post.likes}</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right Green Navigation Rail (Desktop) */}
        <aside
          className="dz-desktop-sidebar"
          style={{
            background: 'linear-gradient(180deg, #1b6b46 0%, #14532d 100%)',
            borderRadius: '14px',
            border: '2px solid #d4af37',
            padding: '10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            boxShadow: '0 6px 16px rgba(20, 83, 45, 0.2)'
          }}
        >
          {SIDEBAR_ITEMS.map((item) => {
            const active = tab === item.key
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => goPage(item.key)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  borderRadius: '9px',
                  border: active ? '1.5px solid #fde68a' : '1px solid rgba(255,255,255,0.16)',
                  background: active ? '#d97706' : 'rgba(255,255,255,0.08)',
                  color: '#ffffff',
                  fontFamily: 'inherit',
                  fontSize: '12.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  textAlign: 'right'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span style={{ background: '#ef4444', color: '#fff', borderRadius: '9999px', fontSize: '10.5px', padding: '0 6px', fontWeight: 800 }}>
                    {item.badge}
                  </span>
                ) : null}
              </button>
            )
          })}

          {typeof sharedProps.onSignOut === 'function' ? (
            <button
              type="button"
              onClick={sharedProps.onSignOut}
              style={{
                width: '100%',
                marginTop: '4px',
                padding: '8px 10px',
                borderRadius: '9px',
                border: '1px solid rgba(255,255,255,0.28)',
                background: 'rgba(15, 23, 42, 0.35)',
                color: '#ffffff',
                fontFamily: 'inherit',
                fontSize: '12.5px',
                fontWeight: 800,
                cursor: 'pointer',
                textAlign: 'right'
              }}
            >
              {'↪ \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062e\u0631\u0648\u062c'}
            </button>
          ) : null}
        </aside>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="dz-mobile-bottom-bar" aria-label={'\u0627\u0644\u062a\u0646\u0642\u0644 \u0627\u0644\u0633\u0631\u064a\u0639'}>
        {[
          { key: 'rewards', label: 'المكافآت', icon: '🎁' },
          { key: 'settings', label: '\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a', icon: '\u2699\uFE0F' },
          { key: 'messages', label: '\u0627\u0644\u0631\u0633\u0627\u0626\u0644', icon: '\u2709\uFE0F' },
          { key: 'home', label: '\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629', icon: '\uD83C\uDFE0' },
          { key: 'opportunities', label: '\u0627\u0644\u0645\u0641\u0636\u0644\u0629', icon: '\u2665\uFE0F' },
          { key: 'profile', label: '\u0625\u062d\u0635\u0627\u0626\u064a\u0627\u062a\u064a', icon: '\uD83D\uDCCA' }
        ].map((nb) => (
          <button
            key={nb.label}
            type="button"
            onClick={() => goPage(nb.key)}
            style={{
              position: 'relative',
              background: tab === nb.key ? '#ffffff' : 'transparent',
              color: tab === nb.key ? '#0f2544' : '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '5px 8px',
              fontFamily: 'inherit',
              fontSize: '11px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px'
            }}
          >
            <span>{nb.icon}</span>
            <span>{nb.label}</span>
            {nb.badge ? (
              <span style={{ position: 'absolute', top: '-2px', right: '2px', background: '#ef4444', color: '#fff', borderRadius: '999px', fontSize: '9.5px', padding: '0 4px' }}>
                {nb.badge}
              </span>
            ) : null}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <footer
        style={{
          marginTop: '12px',
          background: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #d4af37',
          padding: '8px 14px',
          textAlign: 'center',
          fontSize: '12px',
          fontWeight: 800,
          color: '#14532d'
        }}
      >
        {'❖ © \u0623\u0647\u0644\u0627\u064b \u0645\u062a\u0637\u0648\u0639 DZ - \u0645\u0646 \u0627\u0644\u062c\u0632\u0627\u0626\u0631\u060c \u0628\u0631\u0648\u062d \u0627\u0644\u062a\u0637\u0648\u0639 \u0648\u0627\u0644\u0639\u0637\u0627\u0621 ❖'}
      </footer>
    </div>
  )
}
