
import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Chat from './Chat'
import PostFeed from './PostFeed'
import RewardsStore from './components/RewardsStore'


const BUCKET = 'volunteer-media'

const responsiveCss = `
.profile-shell {
  direction: rtl;
  text-align: right;
}

.profile-shell button,
.profile-shell a,
.profile-shell [role="button"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  unicode-bidi: plaintext;
}

.profile-shell button > span,
.profile-shell a > span {
  display: inline-block;
}

.profile-shell .profile-tabs {
  direction: rtl;
}

.profile-shell svg,
.profile-shell img {
  flex-shrink: 0;
}
.profile-shell {
  width: 100%;
  min-width: 0;
}

.profile-shell button:focus-visible,
.profile-shell input:focus-visible,
.profile-shell textarea:focus-visible,
.profile-shell label:focus-within {
  outline: 3px solid rgba(201, 164, 79, .65);
  outline-offset: 3px;
}

.profile-shell button:disabled {
  opacity: .58;
  cursor: not-allowed;
}

.profile-shell img {
  max-width: 100%;
}

.profile-shell .profile-cover {
  min-height: 190px;
}

.profile-shell .profile-tabs {
  max-width: 100%;
  -webkit-overflow-scrolling: touch;
}

.profile-shell .profile-about {
  min-width: 0;
}

@media (max-width: 640px) {
  .profile-shell {
    margin-top: 12px !important;
    padding-left: 9px !important;
    padding-right: 9px !important;
  }

  .profile-shell .profile-cover {
    height: 190px !important;
  }

  .profile-shell .profile-identity {
    padding: 0 15px 19px !important;
    gap: 12px !important;
  }

  .profile-shell .profile-avatar,
  .profile-shell .profile-avatar-placeholder {
    width: 104px !important;
    height: 104px !important;
  }

  .profile-shell .profile-avatar-placeholder {
    font-size: 38px !important;
  }

  .profile-shell .profile-name {
    font-size: 21px !important;
  }

  .profile-shell .profile-details {
    min-width: 130px !important;
  }

  .profile-shell .profile-visitor-actions {
    padding: 0 15px 18px !important;
  }

  .profile-shell .profile-visitor-actions button {
    flex: 1 1 135px;
  }

  .profile-shell .profile-about {
    padding: 16px !important;
  }

  .profile-shell .profile-tabs {
    gap: 4px !important;
    padding: 6px !important;
  }

  .profile-shell .profile-tabs button {
    padding: 10px 12px !important;
    font-size: 12px !important;
  }

  .profile-shell .profile-ornament {
    gap: 11px !important;
    font-size: 19px !important;
  }

  .profile-shell .profile-top-actions button {
    width: 100%;
  }
}

@media (max-width: 380px) {
  .profile-shell .profile-cover {
    height: 165px !important;
  }

  .profile-shell .profile-avatar,
  .profile-shell .profile-avatar-placeholder {
    width: 88px !important;
    height: 88px !important;
  }

  .profile-shell .profile-name {
    font-size: 18px !important;
  }

  .profile-shell .profile-identity {
    gap: 10px !important;
  }

  .profile-shell .profile-about {
    padding: 12px !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  .profile-shell *,
  .profile-shell *::before,
  .profile-shell *::after {
    transition-duration: .01ms !important;
    animation-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
`

const styles = {
  page: {
    width: '100%',
    maxWidth: '1040px',
    margin: '22px auto',
    padding: '0 14px 34px',
    boxSizing: 'border-box',
    color: '#183B35',
    fontFamily: 'Cairo, Arial, sans-serif'
  },

  emptyProfile: {
    padding: '28px',
    textAlign: 'center',
    color: '#075B46',
    background: '#FFFEF8',
    border: '1px solid #D5BD7B',
    borderRadius: '16px'
  },

  ornament: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '18px',
    color: '#C49A42',
    fontSize: '23px',
    margin: '5px 0 18px',
    textShadow: '0 2px 5px rgba(9,75,65,.12)'
  },

  topActions: {
    display: 'flex',
    justifyContent: 'flex-start',
    marginBottom: '14px'
  },

  card: {
    position: 'relative',
    background: '#FFFEF8',
    border: '1px solid #D5BD7B',
    borderRadius: '22px',
    overflow: 'hidden',
    boxShadow: '0 12px 35px rgba(15,65,55,.10)'
  },

  cover: {
    height: '280px',
    background: 'linear-gradient(125deg, #075B46 0%, #087F70 48%, #174A8B 100%)',
    position: 'relative',
    overflow: 'hidden'
  },

  coverImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block'
  },

  coverPlaceholder: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    color: '#FFF9E9',
    backgroundColor: '#075B46',
    backgroundImage: `
      radial-gradient(circle at 50% 50%, transparent 0 34px, rgba(226,194,116,.22) 35px 37px, transparent 38px),
      repeating-conic-gradient(from 45deg at 50% 50%, rgba(226,194,116,.13) 0deg 4deg, transparent 4deg 45deg),
      linear-gradient(125deg, #075B46 0%, #087F70 48%, #174A8B 100%)
    `,
    backgroundSize: '170px 170px, 90px 90px, cover',
    backgroundPosition: 'center',
    fontSize: '17px',
    position: 'relative',
    textAlign: 'center',
    padding: '20px',
    boxSizing: 'border-box'
  },

  coverPattern: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '18px',
    color: '#E7CB82',
    fontSize: '31px',
    textShadow: '0 2px 12px rgba(0,0,0,.2)',
    marginBottom: '3px'
  },

  coverDecoration: {
    position: 'absolute',
    inset: '10px',
    border: '1px solid rgba(235,205,130,.75)',
    borderRadius: '14px',
    pointerEvents: 'none',
    boxShadow: 'inset 0 0 0 5px rgba(255,255,255,.045), inset 0 0 0 7px rgba(235,205,130,.22)'
  },

  coverButton: {
    position: 'absolute',
    bottom: '20px',
    right: '20px',
    background: '#FFF9E9',
    color: '#075B46',
    border: '1px solid #D2B56E',
    padding: '11px 17px',
    borderRadius: '11px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 'bold',
    boxShadow: '0 4px 12px rgba(0,0,0,.16)'
  },

  identity: {
    display: 'flex',
    alignItems: 'center',
    gap: '22px',
    padding: '0 28px 24px',
    flexWrap: 'wrap',
    background: 'linear-gradient(180deg, #FFFEF8 0%, #FBF8ED 100%)'
  },

  avatarArea: {
    position: 'relative',
    marginTop: '-58px',
    zIndex: 2
  },

  avatar: {
    width: '138px',
    height: '138px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '6px solid #FFFEF8',
    outline: '2px solid #C7A354',
    background: '#F4EEDC',
    boxShadow: '0 5px 18px rgba(17,67,56,.18)'
  },

  avatarPlaceholder: {
    width: '138px',
    height: '138px',
    borderRadius: '50%',
    border: '6px solid #FFFEF8',
    outline: '2px solid #C7A354',
    background: 'linear-gradient(135deg, #087F5B, #174A8B)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '48px',
    fontWeight: 'bold',
    boxShadow: '0 5px 18px rgba(17,67,56,.18)'
  },

  avatarButton: {
    position: 'absolute',
    bottom: '8px',
    right: '5px',
    background: '#D9B866',
    color: '#173D32',
    border: '3px solid #FFFEF8',
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '23px',
    fontWeight: 'bold',
    boxShadow: '0 2px 8px rgba(0,0,0,.14)'
  },

  details: {
    paddingTop: '17px',
    flex: 1,
    minWidth: '180px'
  },

  name: {
    margin: '0 0 8px',
    fontSize: '25px',
    color: '#075B46',
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    flexWrap: 'wrap',
    fontWeight: '800'
  },

  badge: {
    width: '23px',
    height: '23px',
    borderRadius: '50%',
    color: 'white',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '15px',
    border: '2px solid #E5D09A',
    boxShadow: '0 2px 5px rgba(0,0,0,.12)'
  },

  meta: {
    color: '#45665C',
    margin: '0 0 8px',
    fontSize: '14px',
    fontWeight: '600'
  },

  status: {
    color: '#73847C',
    fontSize: '13px',
    margin: 0
  },

  message: {
    margin: '12px 20px 18px',
    padding: '12px 15px',
    color: '#075B46',
    background: '#EDF7F0',
    borderRight: '4px solid #0B8060',
    borderRadius: '9px',
    overflowWrap: 'anywhere',
    lineHeight: 1.8,
    fontSize: '14px'
  },

  primaryButton: {
    background: 'linear-gradient(135deg, #0A8A64, #075B46)',
    color: '#fff',
    border: '1px solid #D2B56E',
    padding: '11px 18px',
    borderRadius: '11px',
    cursor: 'pointer',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(7,91,70,.16)',
    transition: 'all .2s ease'
  },

  secondaryButton: {
    background: '#F6F0DF',
    color: '#174C3C',
    border: '1px solid #D6C28E',
    padding: '11px 18px',
    borderRadius: '11px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },

  followButton: {
    background: 'linear-gradient(135deg, #2864C4, #16458F)',
    color: '#fff',
    border: '1px solid #C6A85D',
    padding: '11px 18px',
    borderRadius: '11px',
    cursor: 'pointer',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(22,69,143,.15)'
  },

  friendButton: {
    background: 'linear-gradient(135deg, #0C9990, #08716C)',
    color: '#fff',
    border: '1px solid #D2B56E',
    padding: '11px 18px',
    borderRadius: '11px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },

  acceptedButton: {
    background: '#E7F3E9',
    color: '#087044',
    border: '1px solid #A9D2B4',
    padding: '11px 18px',
    borderRadius: '11px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },

  acceptButton: {
    background: '#087F5B',
    color: '#fff',
    border: 'none',
    padding: '9px 15px',
    borderRadius: '9px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },

  rejectButton: {
    background: '#B83D36',
    color: '#fff',
    border: 'none',
    padding: '9px 15px',
    borderRadius: '9px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },

  friendResponse: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    flexWrap: 'wrap',
    padding: '9px 12px',
    background: '#F8F5E9',
    border: '1px solid #E6D7AC',
    borderRadius: '11px'
  },

  requestText: {
    color: '#38574D',
    fontSize: '14px',
    fontWeight: 'bold'
  },

  visitorActions: {
    padding: '0 28px 24px',
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    alignItems: 'center'
  },

  tabs: {
    display: 'flex',
    gap: '7px',
    overflowX: 'auto',
    background: '#FFFEF8',
    border: '1px solid #D8C58F',
    borderRadius: '15px',
    marginTop: '17px',
    padding: '8px',
    boxShadow: '0 4px 14px rgba(15,65,49,.06)',
    scrollbarWidth: 'thin'
  },

  tab: {
    flex: '0 0 auto',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    border: '1px solid transparent',
    background: 'transparent',
    color: '#527267',
    padding: '12px 17px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontWeight: '700',
    fontSize: '14px',
    whiteSpace: 'nowrap',
    transition: 'all .2s ease'
  },

  tabIcon: {
    fontSize: '17px',
    color: '#B38C3D'
  },

  activeTab: {
    color: '#fff',
    background: 'linear-gradient(135deg, #087F5B, #075B46)',
    border: '1px solid #C9A95D',
    boxShadow: '0 3px 9px rgba(7,91,70,.18), inset 0 -3px 0 rgba(225,194,116,.9)'
  },

  tabContent: {
    marginTop: '18px',
    minWidth: 0
  },

  aboutCard: {
    position: 'relative',
    background: '#FFFEF8',
    border: '1px solid #D8C58F',
    borderRadius: '17px',
    padding: '24px',
    boxShadow: '0 5px 18px rgba(15,65,49,.07)',
    overflow: 'hidden'
  },

  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '14px',
    flexWrap: 'wrap',
    marginBottom: '20px',
    color: '#075B46',
    paddingBottom: '15px',
    borderBottom: '1px solid #E9DFC2'
  },

  sectionEyebrow: {
    display: 'block',
    color: '#B18A3E',
    fontSize: '11px',
    fontWeight: '800',
    letterSpacing: '1.4px',
    marginBottom: '5px'
  },

  infoRow: {
    display: 'flex',
    gap: '15px',
    alignItems: 'flex-start',
    padding: '16px 2px',
    borderBottom: '1px solid #EEE7D5',
    color: '#294D40',
    lineHeight: 1.8
  },

  infoIcon: {
    width: '39px',
    height: '39px',
    flex: '0 0 39px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#F0F5E9',
    border: '1px solid #D9DDBF',
    borderRadius: '11px',
    fontSize: '18px'
  },

  emptyState: {
    textAlign: 'center',
    padding: '42px 18px',
    color: '#657B71',
    lineHeight: '1.9',
    background: 'linear-gradient(135deg, #F7F7EC, #F0F5EF)',
    border: '1px dashed #C9B77E',
    borderRadius: '13px'
  },

  editForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '20px',
    background: 'linear-gradient(135deg, #F6F7EC, #EEF5EF)',
    border: '1px solid #D8C58F',
    borderRadius: '13px',
    marginBottom: '22px'
  },

  fieldLabel: {
    fontWeight: 'bold',
    fontSize: '14px',
    color: '#174C3C'
  },

  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '13px 14px',
    border: '1px solid #C7B987',
    borderRadius: '9px',
    fontSize: '14px',
    background: '#FFFEF8',
    color: '#18352D',
    outlineColor: '#087F5B',
    fontFamily: 'inherit'
  },

  textarea: {
    width: '100%',
    minHeight: '110px',
    boxSizing: 'border-box',
    padding: '13px 14px',
    border: '1px solid #C7B987',
    borderRadius: '9px',
    resize: 'vertical',
    fontSize: '14px',
    background: '#FFFEF8',
    color: '#18352D',
    fontFamily: 'inherit',
    lineHeight: 1.8
  },

  counter: {
    textAlign: 'left',
    color: '#718078',
    fontSize: '12px'
  },

  privacyTitle: {
    margin: '12px 0 5px',
    color: '#164D91'
  },

  checkRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 0',
    cursor: 'pointer',
    color: '#35594C',
    fontSize: '14px'
  },

  formActions: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    marginTop: '12px'
  },

  longText: {
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere'
  },

  previewNote: {
    marginTop: '14px',
    padding: '14px 16px',
    background: '#EAF2FC',
    color: '#164D91',
    border: '1px solid #B9CBE5',
    borderRadius: '11px',
    fontSize: '13px',
    lineHeight: 1.8
  }
}

export default function Profile({
  profile,
  user,
  ar = true,
  onProfileUpdated
}) {
  const [uploading, setUploading] = useState('')
  const [message, setMessage] = useState('')
  const [publicPreview, setPublicPreview] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('posts')
  const [editingAbout, setEditingAbout] = useState(false)
  const [savingAbout, setSavingAbout] = useState(false)

  const [friendRequest, setFriendRequest] = useState(null)
  const [followed, setFollowed] = useState(false)
  const [contactLoading, setContactLoading] = useState(false)
  const [contactActionLoading, setContactActionLoading] = useState(false)  
  const isOwner = Boolean(
    user?.id && profile?.id && user.id === profile.id
  )
  const [pointsWallet, setPointsWallet] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function loadPoints() {
      if (!profile?.id || !isOwner) {
        setPointsWallet(null)
        return
      }
      const { data, error } = await supabase
        .from('point_wallets')
        .select('balance,total_earned,total_spent')
        .eq('owner_id', profile.id)
        .maybeSingle()

      if (!cancelled) {
        if (error) {
          console.error('Points loading error:', error)
          setPointsWallet(null)
        } else {
          setPointsWallet(data)
        }
      }
    }
    loadPoints()
    return () => { cancelled = true }
  }, [profile?.id, isOwner])

  const isArabic = ar
const isAssociation = profile?.account_type === 'association'
  const isVolunteer = profile?.account_type === 'volunteer'

  const verified =
    profile?.verification_status === 'approved' ||
    profile?.verification_status === 'verified'

  const [aboutDraft, setAboutDraft] = useState({
    municipality: '',
    bio: '',
    skills: '',
    volunteer_interests: '',
    public_bio: true,
    public_skills: true,
    public_interests: true,
    public_municipality: true
  })

  useEffect(() => {
    let cancelled = false

    async function loadContactStatus() {
      if (!user?.id || !profile?.id || isOwner) {
        setFriendRequest(null)
        setFollowed(false)
        return
      }

      setContactLoading(true)

      try {
        const results = await Promise.all([
          supabase
            .from('friend_requests')
            .select('*')
            .or(
              `and(sender_id.eq.${user.id},receiver_id.eq.${profile.id}),and(sender_id.eq.${profile.id},receiver_id.eq.${user.id})`
            ),

          supabase
            .from('profile_follows')
            .select('id')
            .eq('follower_id', user.id)
            .eq('following_id', profile.id)
            .maybeSingle()
        ])

        if (cancelled) return

        const friendResult = results[0]
        const followResult = results[1]

        if (friendResult.error) throw friendResult.error
        if (followResult.error) throw followResult.error

        const requests = friendResult.data || []

        const selectedRequest =
          requests.find(item => item.status === 'accepted') ||
          requests.find(item => item.status === 'pending') ||
          requests[0] ||
          null

        setFriendRequest(selectedRequest)
        setFollowed(Boolean(followResult.data))
      } catch (error) {
        console.error('خطأ تحم�Šل حالة الت�ˆاصل:', error)

        if (!cancelled) {
          setMessage(
            isArabic
              ? `تعذر تحم�Šل حالة الت�ˆاصل: ${error.message}`
              : `Could not load contact status: ${error.message}`
          )
        }
      } finally {
        if (!cancelled) setContactLoading(false)
      }
    }

    loadContactStatus()

    return () => {
      cancelled = true
    }
  }, [user?.id, profile?.id, isOwner, isArabic])

  useEffect(() => {
    if (!profile) return

    setAboutDraft({
      municipality: profile.municipality || '',
      bio: profile.bio || '',
      skills: Array.isArray(profile.skills)
        ? profile.skills.join(', ')
        : '',
      volunteer_interests: Array.isArray(profile.volunteer_interests)
        ? profile.volunteer_interests.join(', ')
        : '',
      public_bio: profile.public_bio ?? true,
      public_skills: profile.public_skills ?? true,
      public_interests: profile.public_interests ?? true,
      public_municipality: profile.public_municipality ?? true
    })
  }, [
    profile?.id,
    profile?.municipality,
    profile?.bio,
    profile?.skills?.join(','),
    profile?.volunteer_interests?.join(','),
    profile?.public_bio,
    profile?.public_skills,
    profile?.public_interests,
    profile?.public_municipality
  ])

  const avatarUrl = profile?.avatar_path
    ? supabase.storage
        .from(BUCKET)
        .getPublicUrl(profile.avatar_path).data.publicUrl
    : ''

  const coverUrl = profile?.cover_path
    ? supabase.storage
        .from(BUCKET)
        .getPublicUrl(profile.cover_path).data.publicUrl
    : ''

  const badgeColor = isAssociation ? '#087F5B' : '#2457B8'

  const tabs = [
    { id: 'posts', label: isArabic ? 'المنش�ˆرات' : 'Posts', icon: 'â–¤' },
    { id: 'about', label: isArabic ? 'ح�ˆل' : 'About', icon: 'âœ§' },
    { id: 'media', label: isArabic ? 'الص�ˆر Ùˆال�ÙŠد�ŠÙˆهات' : 'Photos & Videos', icon: 'â–§' },
    { id: 'activities', label: isArabic ? 'الأنشطة التط�ˆع�Šة' : 'Volunteer Activities', icon: 'âœ¿' },
    ...(isOwner ? [{ id: 'rewards', label: isArabic ? 'طلبات�Š' : 'My Redemptions', icon: 'ðŸŽ' }] : []),
  ]

  function updateDraft(key, value) {
    setAboutDraft(previous => ({
      ...previous,
      [key]: value
    }))
  }

  function splitValues(value) {
    return value
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
  }

  function canShowPublicly(privacyField) {
    if (isOwner && !publicPreview) return true
    return profile?.[privacyField] !== false
  }

  async function sendFriendRequest() {
    if (
      !user?.id ||
      !profile?.id ||
      isOwner ||
      !isVolunteer ||
      contactActionLoading
    ) return

    setContactActionLoading(true)
    setMessage('')

    try {
      if (friendRequest?.status === 'rejected') {
        const { error: deleteError } = await supabase
          .from('friend_requests')
          .delete()
          .eq('id', friendRequest.id)

        if (deleteError) throw deleteError

        setFriendRequest(null)
      }

      const { data, error } = await supabase
        .from('friend_requests')
        .insert({
          sender_id: user.id,
          receiver_id: profile.id,
          status: 'pending'
        })
        .select()
        .single()

      if (error) throw error

      setFriendRequest(data)
      setMessage(
        isArabic
          ? 'تم إرسال طلب الصداقة بنجاح.'
          : 'Friend request sent successfully.'
      )
    } catch (error) {
      console.error('خطأ إرسال طلب الصداقة:', error)
      setMessage(
        isArabic
          ? `تعذر إرسال طلب الصداقة: ${error.message}`
          : `Could not send friend request: ${error.message}`
      )
    } finally {
      setContactActionLoading(false)
    }
  }

  async function respondToFriendRequest(status) {
    if (
      !friendRequest ||
      friendRequest.receiver_id !== user?.id ||
      friendRequest.status !== 'pending' ||
      contactActionLoading
    ) return

    setContactActionLoading(true)
    setMessage('')

    try {
      const { data, error } = await supabase
        .from('friend_requests')
        .update({
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', friendRequest.id)
        .eq('receiver_id', user.id)
        .eq('status', 'pending')
        .select()
        .single()

      if (error) throw error

      setFriendRequest(data)
      setMessage(
        status === 'accepted'
          ? (isArabic ? 'تم قب�ˆل طلب الصداقة.' : 'Friend request accepted.')
          : (isArabic ? 'تم ر�ض طلب الصداقة.' : 'Friend request rejected.')
      )
    } catch (error) {
      console.error('خطأ الرد على طلب الصداقة:', error)
      setMessage(
        isArabic
          ? `تعذر تن�ÙŠذ العمل�Šة: ${error.message}`
          : `Could not complete action: ${error.message}`
      )
    } finally {
      setContactActionLoading(false)
    }
  }

  async function removeFriendRequest() {
    if (!friendRequest || contactActionLoading) return

    const confirmed = window.confirm(
      isArabic
        ? 'هل تر�Šد إلغاء طلب الصداقة أ�ˆ حذ� الصداقة�Ÿ'
        : 'Do you want to cancel the request or remove this friendship?'
    )

    if (!confirmed) return

    setContactActionLoading(true)
    setMessage('')

    try {
      const { error } = await supabase
        .from('friend_requests')
        .delete()
        .eq('id', friendRequest.id)

      if (error) throw error

      setFriendRequest(null)
      setMessage(
        isArabic
          ? 'تم إلغاء طلب الصداقة.'
          : 'Friend request removed.'
      )
    } catch (error) {
      console.error('خطأ إلغاء الصداقة:', error)
      setMessage(
        isArabic
          ? `تعذر إلغاء الصداقة: ${error.message}`
          : `Could not remove friendship: ${error.message}`
      )
    } finally {
      setContactActionLoading(false)
    }
  }

  async function toggleFollow() {
    if (
      !user?.id ||
      !profile?.id ||
      isOwner ||
      contactActionLoading
    ) return

    setContactActionLoading(true)
    setMessage('')

    try {
      if (followed) {
        const { error } = await supabase
          .from('profile_follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', profile.id)

        if (error) throw error

        setFollowed(false)
        setMessage(isArabic ? 'تم إلغاء المتابعة.' : 'You unfollowed this account.')
      } else {
        const { error } = await supabase
          .from('profile_follows')
          .insert({
            follower_id: user.id,
            following_id: profile.id
          })

        if (error) throw error

        setFollowed(true)
        setMessage(isArabic ? 'أصبحت تتابع هذا الحساب.' : 'You are now following this account.')
      }
    } catch (error) {
      console.error('خطأ المتابعة:', error)
      setMessage(
        isArabic
          ? `تعذرت عمل�Šة المتابعة: ${error.message}`
          : `Could not update follow status: ${error.message}`
      )
    } finally {
      setContactActionLoading(false)
    }
  }

  async function uploadImage(file, type) {
    if (!file || !user?.id || !isOwner) return

    if (!file.type.startsWith('image/')) {
      setMessage(isArabic ? 'ÙŠرجى اخت�Šار ص�ˆرة Ùقط.' : 'Please select an image.')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage(
        isArabic
          ? 'حجم الص�ˆرة ÙŠجب ألا ÙŠتجا�ˆز 10 م�Šغابا�Šت.'
          : 'Image must be under 10 MB.'
      )
      return
    }

    setUploading(type)
    setMessage('')

    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const folder = type === 'avatar' ? 'avatars' : 'covers'
      const path = `${user.id}/${folder}/${Date.now()}-${safeName}`
      const column = type === 'avatar' ? 'avatar_path' : 'cover_path'

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) throw uploadError

      const { data, error: updateError } = await supabase
        .from('profiles')
        .update({ [column]: path })
        .eq('id', user.id)
        .select()
        .single()

      if (updateError) throw updateError

      onProfileUpdated?.(data)
      setMessage(isArabic ? 'تم تحد�Šث الص�ˆرة بنجاح.' : 'Image updated successfully.')
    } catch (error) {
      console.error('خطأ ر�ع الص�ˆرة:', error)
      setMessage(
        isArabic
          ? `تعذر تحد�Šث الص�ˆرة: ${error.message}`
          : `Could not update image: ${error.message}`
      )
    } finally {
      setUploading('')
    }
  }

  async function saveAbout() {
    if (!isOwner || !user?.id || savingAbout) return

    if (aboutDraft.bio.length > 500) {
      setMessage(
        isArabic
          ? 'النبذة التعر�ŠÙÙŠة ÙŠجب ألا تتجا�ˆز 500 حر�.'
          : 'Bio must not exceed 500 characters.'
      )
      return
    }

    setSavingAbout(true)
    setMessage('')

    try {
      const updates = {
        municipality: aboutDraft.municipality.trim(),
        bio: aboutDraft.bio.trim(),
        skills: splitValues(aboutDraft.skills),
        volunteer_interests: splitValues(aboutDraft.volunteer_interests),
        public_bio: Boolean(aboutDraft.public_bio),
        public_skills: Boolean(aboutDraft.public_skills),
        public_interests: Boolean(aboutDraft.public_interests),
        public_municipality: Boolean(aboutDraft.public_municipality)
      }

      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single()

      if (error) throw error

      if (!data) {
        throw new Error('لم ÙŠتم إرجاع ب�Šانات المل� الشخص�Š بعد التحد�Šث.')
      }

      onProfileUpdated?.(data)
      setEditingAbout(false)
      setMessage(isArabic ? 'تم ح�ظ معل�ˆمات�ƒ بنجاح.' : 'Your information was saved successfully.')
    } catch (error) {
      console.error('خطأ الح�ظ:', error)
      setMessage(
        isArabic
          ? `تعذر ح�ظ المعل�ˆمات: ${error.message}`
          : `Could not save information: ${error.message}`
      )
    } finally {
      setSavingAbout(false)
    }
  }

  function cancelAboutEditing() {
    if (!profile) return

    setAboutDraft({
      municipality: profile.municipality || '',
      bio: profile.bio || '',
      skills: Array.isArray(profile.skills) ? profile.skills.join(', ') : '',
      volunteer_interests: Array.isArray(profile.volunteer_interests)
        ? profile.volunteer_interests.join(', ')
        : '',
      public_bio: profile.public_bio ?? true,
      public_skills: profile.public_skills ?? true,
      public_interests: profile.public_interests ?? true,
      public_municipality: profile.public_municipality ?? true
    })

    setEditingAbout(false)
    setMessage('')
  }

  if (!profile) {
    return (
      <div style={styles.page} className="profile-shell">
        <style>{responsiveCss}</style>
        {isArabic ? 'لا ت�ˆجد ب�Šانات لهذا المل� الشخص�Š.' : 'Profile not found.'}
      </div>
    )
  }

  const incomingRequest =
    friendRequest?.status === 'pending' &&
    friendRequest.receiver_id === user?.id

  const outgoingRequest =
    friendRequest?.status === 'pending' &&
    friendRequest.sender_id === user?.id

  const areFriends = friendRequest?.status === 'accepted'

  return (
    <div
      style={styles.page}
      className="profile-shell"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <style>{responsiveCss}</style>

      <div style={styles.ornament} className="profile-ornament" aria-hidden="true">
        <span>âœ¦</span>
        <span>â–</span>
        <span>âœ§</span>
        <span>â–</span>
        <span>âœ¦</span>
      </div>

      {isOwner && (
        <div style={styles.topActions} className="profile-top-actions">
          <button
            type="button"
            style={publicPreview ? styles.secondaryButton : styles.primaryButton}
            onClick={() => {
              setPublicPreview(previous => !previous)
              setChatOpen(false)
              setEditingAbout(false)
            }}
          >
            {publicPreview
              ? (isArabic ? 'الع�ˆدة إلى تعد�Šل مل�ÙŠ' : 'Back to editing')
              : (isArabic ? 'معا�Šنة مل�ÙŠ Ùƒما ÙŠراه الجمه�ˆر' : 'Preview public profile')}
          </button>
        </div>
      )}

      <div style={styles.card}>
        <div style={styles.cover} className="profile-cover">
          {coverUrl ? (
            <img src={coverUrl} alt="Cover" style={styles.coverImage} />
          ) : (
            <div style={styles.coverPlaceholder}>
              <div style={styles.coverPattern} aria-hidden="true">
                <span>âœ¦</span>
                <span>â–</span>
                <span>âœ§</span>
                <span>â–</span>
                <span>âœ¦</span>
              </div>
              <strong>{isArabic ? 'Ùضاء العطاء' : 'Space of Giving'}</strong>
              <span>{isArabic ? 'معاً نصنع أثراً إ�Šجاب�Šاً' : 'Together we make a positive impact'}</span>
            </div>
          )}

          <div style={styles.coverDecoration} />

          {isOwner && !publicPreview && (
            <label style={styles.coverButton}>
              {uploading === 'cover'
                ? (isArabic ? 'جار� الر�ع...' : 'Uploading...')
                : (isArabic ? 'ðŸ“· تغ�ŠÙŠر الغلا�' : 'ðŸ“· Change cover')}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                disabled={Boolean(uploading)}
                onChange={e => {
                  uploadImage(e.target.files?.[0], 'cover')
                  e.target.value = ''
                }}
              />
            </label>
          )}
        </div>

        <div style={styles.identity} className="profile-identity">
          <div style={styles.avatarArea}>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Profile"
                style={styles.avatar}
                className="profile-avatar"
              />
            ) : (
              <div
                style={styles.avatarPlaceholder}
                className="profile-avatar-placeholder"
              >
                {(profile.full_name || '?').charAt(0)}
              </div>
            )}

            {isOwner && !publicPreview && (
              <label style={styles.avatarButton}>
                +
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  disabled={Boolean(uploading)}
                  onChange={e => {
                    uploadImage(e.target.files?.[0], 'avatar')
                    e.target.value = ''
                  }}
                />
              </label>
            )}
          </div>

          <div style={styles.details} className="profile-details">
            <h2 style={styles.name} className="profile-name">
              {profile.full_name || (isArabic ? 'مستخدم متط�ˆع' : 'Volunteer')}
              {verified && (
                <span
                  title={isArabic ? 'حساب م�ˆثق' : 'Verified account'}
                  style={{ ...styles.badge, background: badgeColor }}
                >
                  âœ“
                </span>
              )}
            </h2>

            <p style={styles.meta}>
              {isAssociation
                ? (isArabic ? 'جمع�Šة' : 'Association')
                : (isArabic ? 'متط�ˆع' : 'Volunteer')}
              {profile.wilaya ? ` â€¢ ${profile.wilaya}` : ''}
            </p>

            <p style={styles.status}>
              {verified
                ? (isArabic ? 'حساب م�ˆثق' : 'Verified account')
                : profile.verification_status === 'pending'
                  ? (isArabic ? 'طلب الت�ˆث�Šق ق�Šد المراجعة' : 'Verification pending')
                  : profile.verification_status === 'rejected'
                    ? (isArabic ? 'لم تتم الم�ˆا�قة على الت�ˆث�Šق' : 'Verification rejected')
                    : (isArabic ? 'حساب غ�Šر م�ˆثق' : 'Not verified')}
            </p>
            {isOwner && (
              <div style={{marginTop:'14px',padding:'13px',background:'linear-gradient(135deg,#EAF7EF,#F8F3E5)',border:'1px solid #D5BD7B',borderRadius:'12px',display:'flex',flexWrap:'wrap',gap:'16px',justifyContent:'space-around'}}>
                <div style={{textAlign:'center'}}>
                  <strong style={{display:'block',fontSize:'23px',color:'#087F5B'}}>{Number(pointsWallet?.balance || 0).toLocaleString('ar-DZ')}</strong>
                  <small>رص�Šد النقاط</small>
                </div>
                <div style={{textAlign:'center'}}>
                  <strong style={{display:'block',fontSize:'20px',color:'#2457B8'}}>{Number(pointsWallet?.total_earned || 0).toLocaleString('ar-DZ')}</strong>
                  <small>النقاط الم�ƒتسبة</small>
                </div>
                <div style={{textAlign:'center'}}>
                  <strong style={{display:'block',fontSize:'20px',color:'#B66A32'}}>{Number(pointsWallet?.total_spent || 0).toLocaleString('ar-DZ')}</strong>
                  <small>النقاط المصر�ˆÙة</small>
                </div>
              </div>
            )}
          </div>
        </div>

        {(!isOwner || publicPreview) && user?.id && (
          <div style={styles.visitorActions} className="profile-visitor-actions">
            <button
              type="button"
              style={styles.primaryButton}
              disabled={isOwner}
              onClick={() => {
                if (!isOwner) setChatOpen(!chatOpen)
              }}
            >
              {chatOpen
                ? (isArabic ? 'إغلاق المحادثة' : 'Close chat')
                : (isArabic ? 'ðŸ’¬ مراسلة' : 'ðŸ’¬ Send message')}
            </button>

            <button
              type="button"
              style={followed ? styles.secondaryButton : styles.followButton}
              disabled={isOwner || contactLoading || contactActionLoading}
              onClick={toggleFollow}
            >
              {contactLoading
                ? (isArabic ? 'جار� التحم�Šل...' : 'Loading...')
                : followed
                  ? (isArabic ? 'âœ“ تتابعه' : 'âœ“ Following')
                  : (isArabic ? '+ متابعة' : '+ Follow')}
            </button>

            {isVolunteer && (
              <>
                {(!friendRequest || friendRequest.status === 'rejected') && (
                  <button
                    type="button"
                    style={styles.friendButton}
                    disabled={isOwner || contactLoading || contactActionLoading}
                    onClick={sendFriendRequest}
                  >
                    {isArabic ? 'ðŸ‘¤ إضا�ة صد�Šق' : 'ðŸ‘¤ Add friend'}
                  </button>
                )}

                {outgoingRequest && (
                  <button
                    type="button"
                    style={styles.secondaryButton}
                    disabled={contactActionLoading}
                    onClick={removeFriendRequest}
                  >
                    {isArabic ? 'â³ طلب الصداقة ق�Šد الانتظار' : 'â³ Request pending'}
                  </button>
                )}

                {incomingRequest && (
                  <div style={styles.friendResponse}>
                    <span style={styles.requestText}>
                      {isArabic ? 'أرسل ل�ƒ طلب صداقة' : 'Sent you a friend request'}
                    </span>
                    <button
                      type="button"
                      style={styles.acceptButton}
                      disabled={contactActionLoading}
                      onClick={() => respondToFriendRequest('accepted')}
                    >
                      {isArabic ? 'قب�ˆل' : 'Accept'}
                    </button>
                    <button
                      type="button"
                      style={styles.rejectButton}
                      disabled={contactActionLoading}
                      onClick={() => respondToFriendRequest('rejected')}
                    >
                      {isArabic ? 'ر�ض' : 'Reject'}
                    </button>
                  </div>
                )}

                {areFriends && (
                  <button
                    type="button"
                    style={styles.acceptedButton}
                    disabled={contactActionLoading}
                    onClick={removeFriendRequest}
                  >
                    {isArabic ? 'âœ“ صد�Šق' : 'âœ“ Friends'}
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {uploading && (
          <p style={styles.message}>
            {isArabic ? 'جار� ر�ع الص�ˆرة...' : 'Uploading image...'}
          </p>
        )}

        {message && (
          <p style={styles.message} role="status">{message}</p>
        )}
      </div>

      <div style={styles.tabs} className="profile-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...styles.tab,
              ...(activeTab === tab.id ? styles.activeTab : {})
            }}
          >
            <span style={styles.tabIcon}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div style={styles.tabContent}>
        {activeTab === 'rewards' && isOwner && <RewardsStore userId={profile.id} showAdminManagement={false} />}
        {activeTab === 'posts' && (
          <PostFeed
            profile={profile}
            user={user}
            ar={ar}
            authorId={profile.id}
            showComposer={isOwner && !publicPreview}
            publicPreview={publicPreview}
            title={isArabic ? 'منش�ˆرات المل� الشخص�Š' : 'Profile Posts'}
          />
        )}

        {activeTab === 'media' && (
          <PostFeed
            profile={profile}
            user={user}
            ar={ar}
            authorId={profile.id}
            showComposer={false}
            mediaOnly={true}
            publicPreview={publicPreview}
            title={isArabic ? 'الص�ˆر Ùˆال�ÙŠد�ŠÙˆهات' : 'Photos & Videos'}
          />
        )}

        {activeTab === 'about' && (
          <div style={styles.aboutCard} className="profile-about">
            <div style={styles.sectionHeader}>
              <div>
                <span style={styles.sectionEyebrow}>
                  {isArabic ? 'التعر�ŠÙ بالحساب' : 'PROFILE DETAILS'}
                </span>
                <h3>{isArabic ? 'معل�ˆمات المتط�ˆع' : 'Volunteer information'}</h3>
              </div>

              {isOwner && !publicPreview && !editingAbout && (
                <button
                  type="button"
                  style={styles.primaryButton}
                  onClick={() => setEditingAbout(true)}
                >
                  âœï¸ {isArabic ? 'تعد�Šل معل�ˆمات�Š' : 'Edit information'}
                </button>
              )}
            </div>

            {editingAbout && isOwner && !publicPreview && (
              <div style={styles.editForm}>
                <label style={styles.fieldLabel}>
                  {isArabic ? 'البلد�Šة' : 'Municipality'}
                </label>
                <input
                  style={styles.input}
                  value={aboutDraft.municipality}
                  maxLength={100}
                  onChange={e => updateDraft('municipality', e.target.value)}
                  placeholder={isArabic ? 'أدخل اسم البلد�Šة' : 'Enter municipality'}
                />

                <label style={styles.fieldLabel}>
                  {isArabic ? 'نبذة تعر�ŠÙÙŠة عن�ƒ' : 'About me'}
                </label>
                <textarea
                  style={styles.textarea}
                  maxLength={500}
                  value={aboutDraft.bio}
                  onChange={e => updateDraft('bio', e.target.value)}
                  placeholder={isArabic ? 'ا�ƒتب نبذة مختصرة عن ن�س�ƒ...' : 'Write a short introduction...'}
                />
                <small style={styles.counter}>{aboutDraft.bio.length}/500</small>

                <label style={styles.fieldLabel}>
                  {isArabic ? 'مهارات�ƒ (ا�صل ب�Šنها ب�اصلة)' : 'Skills (separate with commas)'}
                </label>
                <input
                  style={styles.input}
                  value={aboutDraft.skills}
                  onChange={e => updateDraft('skills', e.target.value)}
                  placeholder={isArabic ? 'الإسعا�ات الأ�ˆل�Šة�Œ التنظ�Šم�Œ الإعلام' : 'First aid, organization, media'}
                />

                <label style={styles.fieldLabel}>
                  {isArabic ? 'مجالات التط�ˆع الم�ضلة' : 'Volunteer interests'}
                </label>
                <input
                  style={styles.input}
                  value={aboutDraft.volunteer_interests}
                  onChange={e => updateDraft('volunteer_interests', e.target.value)}
                  placeholder={isArabic ? 'الب�Šئة�Œ مساعدة المحتاج�Šن�Œ الثقا�ة' : 'Environment, charity, culture'}
                />

                <h4 style={styles.privacyTitle}>
                  ðŸ”’ {isArabic ? 'إعدادات الخص�ˆص�Šة' : 'Privacy settings'}
                </h4>

                {[
                  ['public_municipality', 'إظهار البلد�Šة للعامة', 'Show municipality publicly'],
                  ['public_bio', 'إظهار النبذة للعامة', 'Show bio publicly'],
                  ['public_skills', 'إظهار المهارات للعامة', 'Show skills publicly'],
                  ['public_interests', 'إظهار الاهتمامات للعامة', 'Show interests publicly']
                ].map(([key, arabicLabel, englishLabel]) => (
                  <label key={key} style={styles.checkRow}>
                    <input
                      type="checkbox"
                      checked={Boolean(aboutDraft[key])}
                      disabled={savingAbout}
                      onChange={e => updateDraft(key, e.target.checked)}
                    />
                    {isArabic ? arabicLabel : englishLabel}
                  </label>
                ))}

                <div style={styles.formActions}>
                  <button
                    type="button"
                    style={styles.primaryButton}
                    disabled={savingAbout}
                    onClick={saveAbout}
                  >
                    {savingAbout
                      ? (isArabic ? 'جار� الح�ظ...' : 'Saving...')
                      : (isArabic ? 'ðŸ’¾ ح�ظ التغ�ŠÙŠرات' : 'ðŸ’¾ Save changes')}
                  </button>

                  <button
                    type="button"
                    style={styles.secondaryButton}
                    disabled={savingAbout}
                    onClick={cancelAboutEditing}
                  >
                    {isArabic ? 'إلغاء' : 'Cancel'}
                  </button>
                </div>
              </div>
            )}

            <div style={styles.infoRow}>
              <span style={styles.infoIcon}>ðŸ‘¤</span>
              <div>
                <strong>{isArabic ? 'الاسم' : 'Name'}</strong>
                <p>{profile.full_name || 'â€”'}</p>
              </div>
            </div>

            <div style={styles.infoRow}>
              <span style={styles.infoIcon}>ðŸ·ï¸</span>
              <div>
                <strong>{isArabic ? 'ن�ˆع الحساب' : 'Account type'}</strong>
                <p>{isAssociation ? (isArabic ? 'جمع�Šة' : 'Association') : (isArabic ? 'متط�ˆع' : 'Volunteer')}</p>
              </div>
            </div>

            <div style={styles.infoRow}>
              <span style={styles.infoIcon}>ðŸ“</span>
              <div>
                <strong>{isArabic ? 'ال�ˆلا�Šة' : 'Wilaya'}</strong>
                <p>{profile.wilaya || (isArabic ? 'غ�Šر محددة' : 'Not specified')}</p>
              </div>
            </div>

            {canShowPublicly('public_municipality') && profile.municipality && (
              <div style={styles.infoRow}>
                <span style={styles.infoIcon}>ðŸ˜ï¸</span>
                <div>
                  <strong>{isArabic ? 'البلد�Šة' : 'Municipality'}</strong>
                  <p>{profile.municipality}</p>
                </div>
              </div>
            )}

            {profile.created_at && (
              <div style={styles.infoRow}>
                <span style={styles.infoIcon}>ðŸ“…</span>
                <div>
                  <strong>{isArabic ? 'تار�Šخ الانضمام' : 'Joined'}</strong>
                  <p>{new Date(profile.created_at).toLocaleDateString(isArabic ? 'ar-DZ' : 'en-US')}</p>
                </div>
              </div>
            )}

            {canShowPublicly('public_bio') && profile.bio && (
              <div style={styles.infoRow}>
                <span style={styles.infoIcon}>ðŸ“</span>
                <div>
                  <strong>{isArabic ? 'نبذة عن�Š' : 'About me'}</strong>
                  <p style={styles.longText}>{profile.bio}</p>
                </div>
              </div>
            )}

            {canShowPublicly('public_skills') && profile.skills?.length > 0 && (
              <div style={styles.infoRow}>
                <span style={styles.infoIcon}>â­</span>
                <div>
                  <strong>{isArabic ? 'مهارات�Š' : 'My skills'}</strong>
                  <p>{profile.skills.join(' â€¢ ')}</p>
                </div>
              </div>
            )}

            {canShowPublicly('public_interests') && profile.volunteer_interests?.length > 0 && (
              <div style={styles.infoRow}>
                <span style={styles.infoIcon}>ðŸŒ±</span>
                <div>
                  <strong>{isArabic ? 'مجالات التط�ˆع الم�ضلة' : 'Volunteer interests'}</strong>
                  <p>{profile.volunteer_interests.join(' â€¢ ')}</p>
                </div>
              </div>
            )}

            <div style={styles.infoRow}>
              <span style={styles.infoIcon}>ðŸ›¡ï¸</span>
              <div>
                <strong>{isArabic ? 'حالة الت�ˆث�Šق' : 'Verification status'}</strong>
                <p>
                  {verified
                    ? (isArabic ? 'حساب م�ˆثق âœ“' : 'Verified âœ“')
                    : (isArabic ? 'حساب غ�Šر م�ˆثق' : 'Not verified')}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activities' && (
          <div style={styles.aboutCard} className="profile-about">
            <div style={styles.sectionHeader}>
              <div>
                <span style={styles.sectionEyebrow}>
                  {isArabic ? 'المشار�ƒة Ùˆالأثر' : 'PARTICIPATION & IMPACT'}
                </span>
                <h3>{isArabic ? 'الأنشطة التط�ˆع�Šة' : 'Volunteer Activities'}</h3>
              </div>
            </div>
            <div style={styles.emptyState}>
              <div style={{ fontSize: '42px' }}>ðŸŒ±</div>
              <p>
                {isArabic
                  ? 'س�Šظهر سجل الأنشطة التط�ˆع�Šة هنا عند ربطه بقاعدة الب�Šانات.'
                  : 'Volunteer activity history will appear here once connected to the database.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {chatOpen && !isOwner && user?.id && (
        <Chat
          user={user}
          otherUser={profile}
          ar={ar}
          onClose={() => setChatOpen(false)}
        />
      )}

      {isOwner && publicPreview && (
        <div style={styles.previewNote}>
          {isArabic
            ? 'هذه معا�Šنة لش�ƒل مل�Ùƒ الشخص�Š أمام الز�ˆار.'
            : 'This is a preview of your public profile.'}
        </div>
      )}
    </div>
  )
}

