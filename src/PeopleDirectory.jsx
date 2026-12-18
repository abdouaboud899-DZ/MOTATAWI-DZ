
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import Profile from './Profile'

const styles = {
  page: {
    width: '100%',
    maxWidth: 1100,
    margin: '0 auto',
    color: '#183B35',
    fontFamily: 'Cairo, Arial, sans-serif'
  },
  panel: {
    background: '#FFFEF8',
    border: '1px solid #D5BD7B',
    borderRadius: 18,
    padding: 20,
    boxShadow: '0 8px 25px rgba(15,65,55,.07)',
    marginBottom: 18
  },
  heading: {
    color: '#075B46',
    margin: '0 0 8px',
    fontSize: 22,
    fontWeight: 800
  },
  description: {
    color: '#63786E',
    lineHeight: 1.8,
    margin: '0 0 18px',
    fontSize: 14
  },
  filters: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
    gap: 10
  },
  input: {
    width: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
    padding: '12px 14px',
    border: '1px solid #D4C69A',
    borderRadius: 10,
    background: '#fff',
    color: '#183B35',
    fontFamily: 'inherit',
    fontSize: 14
  },
  button: {
    border: '1px solid #D2B56E',
    borderRadius: 10,
    padding: '10px 15px',
    background: 'linear-gradient(135deg,#087F5B,#075B46)',
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 700,
    fontFamily: 'inherit'
  },
  secondary: {
    border: '1px solid #D6C28E',
    borderRadius: 10,
    padding: '10px 15px',
    background: '#F6F0DF',
    color: '#174C3C',
    cursor: 'pointer',
    fontWeight: 700,
    fontFamily: 'inherit'
  },
  tabs: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16
  },
  tab: {
    border: '1px solid #D6C28E',
    borderRadius: 10,
    padding: '10px 15px',
    background: '#F6F0DF',
    color: '#174C3C',
    cursor: 'pointer',
    fontWeight: 700,
    fontFamily: 'inherit'
  },
  activeTab: {
    background: '#075B46',
    color: '#fff',
    borderColor: '#C9A95D'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,245px),1fr))',
    gap: 14
  },
  person: {
    background: '#FFFEF8',
    border: '1px solid #D8C58F',
    borderRadius: 15,
    padding: 17,
    textAlign: 'center',
    boxShadow: '0 4px 14px rgba(15,65,49,.06)'
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: '50%',
    objectFit: 'cover',
    border: '3px solid #D5BD7B',
    background: '#EDF3E9',
    margin: '0 auto 10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 27,
    fontWeight: 800,
    color: '#075B46'
  },
  name: {
    color: '#075B46',
    fontWeight: 800,
    fontSize: 16,
    margin: '5px 0'
  },
  meta: {
    color: '#718078',
    fontSize: 13,
    margin: '5px 0 13px'
  },
  actions: {
    display: 'flex',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap'
  },
  notice: {
    background: '#EDF7F0',
    border: '1px solid #B9D8C0',
    color: '#075B46',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    lineHeight: 1.8,
    overflowWrap: 'anywhere'
  },
  error: {
    background: '#FFF0ED',
    border: '1px solid #E6B8AE',
    color: '#963B32',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    lineHeight: 1.8,
    overflowWrap: 'anywhere'
  },
  request: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
    padding: 14,
    border: '1px solid #E6D7AC',
    borderRadius: 12,
    marginBottom: 10,
    background: '#FFFEF8'
  }
}

export default function PeopleDirectory({ user, profile, ar = true }) {
  const isArabic = ar

  const [people, setPeople] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [requestLoading, setRequestLoading] = useState(false)
  const [selectedProfile, setSelectedProfile] = useState(null)

  const [search, setSearch] = useState('')
  const [accountType, setAccountType] = useState('all')
  const [wilaya, setWilaya] = useState('')
  const [activeTab, setActiveTab] = useState('discover')
  const [notice, setNotice] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const loadPeople = useCallback(async () => {
    if (!user?.id) {
      setPeople([])
      setLoading(false)
      return
    }

    setLoading(true)
    setErrorMessage('')

    try {
      const { data, error } = await supabase
        .from('public_profiles')
        .select('id,full_name,account_type,wilaya,avatar_path,cover_path,verification_status')
        .order('full_name', { ascending: true })
        .limit(200)

      if (error) throw error

      setPeople((data || []).filter(person => person.id !== user.id))
    } catch (error) {
      console.error('Directory loading error:', error)
      setErrorMessage(
        isArabic
          ? `تعذر تحميل دليل الحسابات. تحقق من صلاحيات قراءة public_profiles في Supabase. التفاصيل: ${error.message}`
          : `Could not load accounts. Check SELECT permissions for public_profiles in Supabase. Details: ${error.message}`
      )
    } finally {
      setLoading(false)
    }
  }, [user?.id, isArabic])

  const loadRequests = useCallback(async () => {
    if (!user?.id) {
      setRequests([])
      return
    }

    try {
      const { data, error } = await supabase
        .from('friend_requests')
        .select('*')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false })

      if (error) throw error

      const rows = data || []
      const otherIds = [
        ...new Set(
          rows.map(item =>
            item.sender_id === user.id
              ? item.receiver_id
              : item.sender_id
          )
        )
      ]

      let profileMap = {}

      if (otherIds.length) {
        const { data: publicData, error: profileError } = await supabase
          .from('public_profiles')
          .select('id,full_name,account_type,wilaya,avatar_path,verification_status')
          .in('id', otherIds)

        if (profileError) throw profileError

        profileMap = Object.fromEntries(
          (publicData || []).map(item => [item.id, item])
        )
      }

      setRequests(
        rows.map(item => ({
          ...item,
          person: profileMap[
            item.sender_id === user.id
              ? item.receiver_id
              : item.sender_id
          ] || null
        }))
      )
    } catch (error) {
      console.error('Requests loading error:', error)
      setErrorMessage(
        isArabic
          ? `تعذر تحميل طلبات الصداقة: ${error.message}`
          : `Could not load friend requests: ${error.message}`
      )
    }
  }, [user?.id, isArabic])

  useEffect(() => {
    loadPeople()
    loadRequests()
  }, [loadPeople, loadRequests])

  const wilayas = useMemo(() => {
    return [...new Set(
      people.map(person => person.wilaya).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, isArabic ? 'ar' : 'en'))
  }, [people, isArabic])

  const filteredPeople = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()

    return people.filter(person => {
      const name = (person.full_name || '').toLocaleLowerCase()
      const personWilaya = (person.wilaya || '').toLocaleLowerCase()

      const matchesSearch =
        !term || name.includes(term) || personWilaya.includes(term)

      const matchesType =
        accountType === 'all' || person.account_type === accountType

      const matchesWilaya =
        !wilaya || person.wilaya === wilaya

      return matchesSearch && matchesType && matchesWilaya
    })
  }, [people, search, accountType, wilaya])

  const incomingRequests = requests.filter(
    item => item.receiver_id === user?.id && item.status === 'pending'
  )

  const outgoingRequests = requests.filter(
    item => item.sender_id === user?.id && item.status === 'pending'
  )

  async function respondToRequest(request, status) {
    if (!user?.id || requestLoading) return

    setRequestLoading(true)
    setNotice('')
    setErrorMessage('')

    try {
      const { error } = await supabase
        .from('friend_requests')
        .update({
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', request.id)
        .eq('receiver_id', user.id)
        .eq('status', 'pending')

      if (error) throw error

      setNotice(
        status === 'accepted'
          ? (isArabic ? 'تم قبول طلب الصداقة.' : 'Friend request accepted.')
          : (isArabic ? 'تم رفض طلب الصداقة.' : 'Friend request rejected.')
      )

      await loadRequests()
    } catch (error) {
      setErrorMessage(
        isArabic
          ? `تعذر تنفيذ الطلب: ${error.message}`
          : `Could not complete request: ${error.message}`
      )
    } finally {
      setRequestLoading(false)
    }
  }

  async function cancelRequest(request) {
    if (!user?.id || requestLoading) return

    const confirmed = window.confirm(
      isArabic ? 'هل تريد إلغاء طلب الصداقة؟' : 'Cancel this friend request?'
    )

    if (!confirmed) return

    setRequestLoading(true)
    setNotice('')
    setErrorMessage('')

    try {
      const { error } = await supabase
        .from('friend_requests')
        .delete()
        .eq('id', request.id)
        .eq('sender_id', user.id)

      if (error) throw error

      setNotice(isArabic ? 'تم إلغاء الطلب.' : 'Request cancelled.')
      await loadRequests()
    } catch (error) {
      setErrorMessage(
        isArabic
          ? `تعذر إلغاء الطلب: ${error.message}`
          : `Could not cancel request: ${error.message}`
      )
    } finally {
      setRequestLoading(false)
    }
  }

  function avatarUrl(path) {
    if (!path) return ''

    return supabase.storage
      .from('volunteer-media')
      .getPublicUrl(path).data.publicUrl
  }

  function openPerson(person) {
    setSelectedProfile(person)
  }

  if (selectedProfile) {
    return (
      <div style={styles.page} dir={isArabic ? 'rtl' : 'ltr'}>
        <button
          type="button"
          style={{ ...styles.button, marginBottom: 15 }}
          onClick={() => setSelectedProfile(null)}
        >
          {isArabic ? '← العودة إلى دليل الحسابات' : '← Back to directory'}
        </button>

        <Profile
          profile={selectedProfile}
          user={user}
          ar={ar}
        />
      </div>
    )
  }

  if (!user?.id) {
    return (
      <div style={styles.page} dir={isArabic ? 'rtl' : 'ltr'}>
        <div style={styles.panel}>
          {isArabic
            ? 'يرجى تسجيل الدخول لاستخدام دليل الحسابات.'
            : 'Please sign in to use the account directory.'}
        </div>
      </div>
    )
  }

  return (
    <div style={styles.page} dir={isArabic ? 'rtl' : 'ltr'}>
      <div style={styles.panel}>
        <h2 style={styles.heading}>
          {isArabic ? '🌐 اكتشف مجتمع متطوع DZ' : '🌐 Discover Motatawi DZ'}
        </h2>

        <p style={styles.description}>
          {isArabic
            ? 'ابحث عن المتطوعين والجمعيات، وتعرّف على الحسابات، وأرسل طلبات الصداقة.'
            : 'Find volunteers and associations, explore profiles, and manage friend requests.'}
        </p>

        <div style={styles.tabs}>
          <button
            type="button"
            style={{
              ...styles.tab,
              ...(activeTab === 'discover' ? styles.activeTab : {})
            }}
            onClick={() => setActiveTab('discover')}
          >
            {isArabic ? '🔎 اكتشاف الحسابات' : '🔎 Discover'}
          </button>

          <button
            type="button"
            style={{
              ...styles.tab,
              ...(activeTab === 'requests' ? styles.activeTab : {})
            }}
            onClick={() => {
              setActiveTab('requests')
              loadRequests()
            }}
          >
            {isArabic
              ? `👥 طلبات الصداقة (${incomingRequests.length})`
              : `👥 Friend requests (${incomingRequests.length})`}
          </button>
        </div>

        {notice && <div style={styles.notice} role="status">{notice}</div>}
        {errorMessage && <div style={styles.error} role="alert">{errorMessage}</div>}

        {activeTab === 'discover' && (
          <>
            <div style={styles.filters}>
              <input
                style={styles.input}
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder={
                  isArabic
                    ? 'ابحث بالاسم أو الولاية...'
                    : 'Search by name or wilaya...'
                }
              />

              <select
                style={styles.input}
                value={accountType}
                onChange={event => setAccountType(event.target.value)}
              >
                <option value="all">{isArabic ? 'كل الحسابات' : 'All accounts'}</option>
                <option value="volunteer">{isArabic ? 'المتطوعون' : 'Volunteers'}</option>
                <option value="association">{isArabic ? 'الجمعيات' : 'Associations'}</option>
              </select>

              <select
                style={styles.input}
                value={wilaya}
                onChange={event => setWilaya(event.target.value)}
              >
                <option value="">{isArabic ? 'كل الولايات' : 'All wilayas'}</option>
                {wilayas.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginTop: 17
            }}>
              <span style={{ color: '#63786E', fontSize: 13 }}>
                {isArabic
                  ? `عدد الحسابات المعروضة: ${filteredPeople.length}`
                  : `Accounts found: ${filteredPeople.length}`}
              </span>

              <button
                type="button"
                style={styles.secondary}
                onClick={() => {
                  setSearch('')
                  setAccountType('all')
                  setWilaya('')
                  loadPeople()
                }}
              >
                {isArabic ? '↻ تحديث النتائج' : '↻ Refresh'}
              </button>
            </div>
          </>
        )}

        {activeTab === 'requests' && (
          <div>
            <h3 style={{ color: '#075B46' }}>
              {isArabic ? 'الطلبات الواردة' : 'Incoming requests'}
            </h3>

            {incomingRequests.length === 0 && (
              <p style={styles.description}>
                {isArabic ? 'لا توجد طلبات صداقة واردة حالياً.' : 'No incoming friend requests.'}
              </p>
            )}

            {incomingRequests.map(request => (
              <div style={styles.request} key={request.id}>
                <div>
                  <strong style={{ color: '#075B46' }}>
                    {request.person?.full_name || (isArabic ? 'حساب مستخدم' : 'User account')}
                  </strong>
                  <div style={styles.meta}>
                    {request.person?.wilaya || ''}
                  </div>
                </div>

                <div style={styles.actions}>
                  <button
                    type="button"
                    style={styles.button}
                    disabled={requestLoading}
                    onClick={() => respondToRequest(request, 'accepted')}
                  >
                    {isArabic ? 'قبول' : 'Accept'}
                  </button>

                  <button
                    type="button"
                    style={styles.secondary}
                    disabled={requestLoading}
                    onClick={() => respondToRequest(request, 'rejected')}
                  >
                    {isArabic ? 'رفض' : 'Reject'}
                  </button>

                  {request.person && (
                    <button
                      type="button"
                      style={styles.secondary}
                      onClick={() => openPerson(request.person)}
                    >
                      {isArabic ? 'الملف الشخصي' : 'Profile'}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <h3 style={{ color: '#075B46', marginTop: 25 }}>
              {isArabic ? 'الطلبات المرسلة' : 'Sent requests'}
            </h3>

            {outgoingRequests.length === 0 && (
              <p style={styles.description}>
                {isArabic ? 'لا توجد طلبات صداقة مرسلة معلقة.' : 'No pending sent requests.'}
              </p>
            )}

            {outgoingRequests.map(request => (
              <div style={styles.request} key={request.id}>
                <div>
                  <strong style={{ color: '#075B46' }}>
                    {request.person?.full_name || (isArabic ? 'حساب مستخدم' : 'User account')}
                  </strong>
                  <div style={styles.meta}>
                    {isArabic ? 'في انتظار الرد' : 'Waiting for response'}
                  </div>
                </div>

                <div style={styles.actions}>
                  <button
                    type="button"
                    style={styles.secondary}
                    disabled={requestLoading}
                    onClick={() => cancelRequest(request)}
                  >
                    {isArabic ? 'إلغاء الطلب' : 'Cancel request'}
                  </button>

                  {request.person && (
                    <button
                      type="button"
                      style={styles.secondary}
                      onClick={() => openPerson(request.person)}
                    >
                      {isArabic ? 'الملف الشخصي' : 'Profile'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {activeTab === 'discover' && (
        <div>
          {loading ? (
            <div style={styles.panel}>
              {isArabic ? 'جارٍ تحميل الحسابات...' : 'Loading accounts...'}
            </div>
          ) : filteredPeople.length === 0 ? (
            <div style={styles.panel}>
              <div style={styles.emptyState}>
                {isArabic
                  ? 'لم نعثر على حسابات مطابقة. جرّب تغيير كلمات البحث أو الفلاتر.'
                  : 'No matching accounts. Try changing your search or filters.'}
              </div>
            </div>
          ) : (
            <div style={styles.grid}>
              {filteredPeople.map(person => {
                const image = avatarUrl(person.avatar_path)

                return (
                  <div style={styles.person} key={person.id}>
                    {image ? (
                      <img
                        src={image}
                        alt=""
                        style={styles.avatar}
                      />
                    ) : (
                      <div style={styles.avatar}>
                        {(person.full_name || '?').charAt(0)}
                      </div>
                    )}

                    <div style={styles.name}>
                      {person.full_name || (isArabic ? 'مستخدم' : 'User')}
                      {(person.verification_status === 'approved' ||
                        person.verification_status === 'verified') && (
                        <span style={{ color: '#087F5B', marginInlineStart: 5 }}>✓</span>
                      )}
                    </div>

                    <div style={styles.meta}>
                      {person.account_type === 'association'
                        ? (isArabic ? 'جمعية' : 'Association')
                        : (isArabic ? 'متطوع' : 'Volunteer')}
                      {person.wilaya ? ` • ${person.wilaya}` : ''}
                    </div>

                    <div style={styles.actions}>
                      <button
                        type="button"
                        style={styles.button}
                        onClick={() => openPerson(person)}
                      >
                        {isArabic ? 'عرض الملف الشخصي' : 'View profile'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
