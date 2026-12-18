import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

const BUCKET = 'memory-media'
const MAX_FILES = 8
const MAX_IMAGE_SIZE = 10 * 1024 * 1024
const MAX_VIDEO_SIZE = 50 * 1024 * 1024
const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime'
]

const text = {
  ar: {
    title: 'ذاكرة التطوع',
    subtitle: 'توثيق المبادرات والعمليات التطوعية بالصور والفيديوهات.',
    create: 'إنشاء ألبوم جديد',
    albumTitle: 'عنوان الألبوم',
    description: 'وصف الألبوم',
    visibility: 'خصوصية الألبوم',
    public: 'عام بعد موافقة الإدارة',
    private: 'خاص للأعضاء المصرح لهم',
    wilaya: 'الولاية',
    activityDate: 'تاريخ النشاط',
    activity: 'ربط بنشاط مؤكد (اختياري)',
    noActivity: 'بدون ربط بنشاط',
    files: 'اختيار صور أو فيديوهات',
    consent: 'أؤكد أن لدي موافقة الأشخاص الظاهرين في الملفات المختارة على نشرها أو مشاركتها مع أعضاء الألبوم.',
    submit: 'إنشاء الألبوم ورفع الملفات',
    loading: 'جارٍ تحميل الألبومات...',
    saving: 'جارٍ إنشاء الألبوم ورفع الملفات...',
    empty: 'لا توجد ألبومات متاحة حاليًا.',
    pending: 'قيد مراجعة الإدارة',
    approved: 'معتمد',
    rejected: 'مرفوض',
    privateBadge: 'خاص',
    publicBadge: 'عام',
    approvedOnly: 'يجب اعتماد الجمعية من إدارة المنصة قبل إنشاء ألبومات ذاكرة التطوع.',
    ownerOnly: 'يمكن للجمعية المالكة إدارة هذا الألبوم.',
    noPermission: 'ليس لديك صلاحية إنشاء ألبومات لهذه الجمعية.',
    consentRequired: 'يجب تأكيد موافقة الأشخاص الظاهرين قبل رفع الملفات.',
    titleRequired: 'يرجى إدخال عنوان الألبوم واختيار ملف واحد على الأقل.',
    maxFiles: 'يمكن اختيار 8 ملفات كحد أقصى في الألبوم الواحد.',
    invalidType: 'نوع أحد الملفات غير مدعوم. استخدم JPG أو PNG أو WEBP أو MP4 أو WEBM أو MOV.',
    tooLargeImage: 'يجب ألا يتجاوز حجم الصورة 10 ميغابايت.',
    tooLargeVideo: 'يجب ألا يتجاوز حجم الفيديو 50 ميغابايت.',
    created: 'تم إنشاء الألبوم ورفع الملفات. الألبوم العام ينتظر مراجعة الإدارة قبل ظهوره للجميع.',
    error: 'تعذر تنفيذ العملية: ',
    album: 'ألبوم',
    manageAccess: 'إدارة الأعضاء المصرح لهم',
    searchMember: 'ابحث عن عضو بالاسم',
    search: 'بحث',
    add: 'إضافة',
    remove: 'إزالة',
    noMembers: 'لا توجد نتائج مطابقة.',
    authorized: 'الأعضاء المصرح لهم',
    noAuthorized: 'لم تتم إضافة أعضاء بعد.',
    accessAdded: 'تمت إضافة العضو إلى الألبوم الخاص.',
    accessRemoved: 'تم إلغاء صلاحية العضو.',
    image: 'صورة',
    video: 'فيديو',
    date: 'تاريخ الإنشاء',
    activityLinked: 'النشاط المرتبط',
    refresh: 'إعادة تحميل',
    selectFiles: 'لم يتم اختيار ملفات'
  },
  en: {
    title: 'Volunteer Memory',
    subtitle: 'Documenting volunteer initiatives through photos and videos.',
    create: 'Create a new album',
    albumTitle: 'Album title',
    description: 'Album description',
    visibility: 'Album privacy',
    public: 'Public after admin approval',
    private: 'Private for authorized members',
    wilaya: 'Wilaya',
    activityDate: 'Activity date',
    activity: 'Link to a confirmed activity (optional)',
    noActivity: 'No linked activity',
    files: 'Choose photos or videos',
    consent: 'I confirm that I have permission from the people shown in the selected files to publish them or share them with album members.',
    submit: 'Create album and upload files',
    loading: 'Loading albums...',
    saving: 'Creating album and uploading files...',
    empty: 'No albums are currently available.',
    pending: 'Pending admin review',
    approved: 'Approved',
    rejected: 'Rejected',
    privateBadge: 'Private',
    publicBadge: 'Public',
    approvedOnly: 'The association must be approved by the platform administrators before creating volunteer memory albums.',
    ownerOnly: 'Only the owning association can manage this album.',
    noPermission: 'You do not have permission to create albums for this association.',
    consentRequired: 'Confirm consent from the people shown before uploading files.',
    titleRequired: 'Enter an album title and select at least one file.',
    maxFiles: 'You can select up to 8 files per album.',
    invalidType: 'A file type is not supported. Use JPG, PNG, WEBP, MP4, WEBM or MOV.',
    tooLargeImage: 'Each image must be 10 MB or smaller.',
    tooLargeVideo: 'Each video must be 50 MB or smaller.',
    created: 'Album and files uploaded. Public albums remain under admin review before appearing to everyone.',
    error: 'Could not complete the operation: ',
    album: 'Album',
    manageAccess: 'Manage authorized members',
    searchMember: 'Search member by name',
    search: 'Search',
    add: 'Add',
    remove: 'Remove',
    noMembers: 'No matching members found.',
    authorized: 'Authorized members',
    noAuthorized: 'No members have been added yet.',
    accessAdded: 'Member added to the private album.',
    accessRemoved: 'Member access revoked.',
    image: 'Image',
    video: 'Video',
    date: 'Created',
    activityLinked: 'Linked activity',
    refresh: 'Refresh',
    selectFiles: 'No files selected'
  }
}

export default function MemoryAlbums({
  profile,
  user,
  ar = true,
  canManage = false
}) {
  const isArabic = ar
  const t = isArabic ? text.ar : text.en
  const associationId = profile?.id
  const isOwner = Boolean(
    profile?.account_type === 'association' &&
    user?.id &&
    associationId &&
    user.id === associationId
  )
  const isApproved = profile?.approval_status === 'approved'
  const mayManage = Boolean(canManage && isOwner && isApproved)

  const [albums, setAlbums] = useState([])
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [titleValue, setTitleValue] = useState('')
  const [description, setDescription] = useState('')
  const [visibility, setVisibility] = useState('public')
  const [wilaya, setWilaya] = useState(profile?.wilaya || '')
  const [activityDate, setActivityDate] = useState('')
  const [activityId, setActivityId] = useState('')
  const [files, setFiles] = useState([])
  const [consent, setConsent] = useState(false)
  const [accessAlbumId, setAccessAlbumId] = useState(null)
  const [memberQuery, setMemberQuery] = useState('')
  const [memberResults, setMemberResults] = useState([])
  const [accessRows, setAccessRows] = useState([])
  const [accessBusy, setAccessBusy] = useState(false)

  const loadAlbums = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      // RLS determines which albums the current user is allowed to see.
      const { data: albumRows, error: albumError } = await supabase
        .from('memory_albums')
        .select('id, association_id, created_by, title, description, visibility, moderation_status, activity_id, activity_date, wilaya, created_at')
        .order('created_at', { ascending: false })

      if (albumError) throw albumError

      const visibleAlbums = albumRows || []
      const albumIds = visibleAlbums.map(album => album.id)

      let mediaRows = []
      let accessData = []

      if (albumIds.length > 0) {
        const { data, error: mediaError } = await supabase
          .from('memory_media')
          .select('id, album_id, file_path, media_type, caption, created_at')
          .in('album_id', albumIds)
          .order('created_at', { ascending: true })

        if (mediaError) throw mediaError
        mediaRows = data || []

        // Only the owning association loads its album-access list.
        if (isOwner) {
          const { data: access, error: accessError } = await supabase
            .from('memory_album_access')
            .select('id, album_id, user_id, created_at')
            .in('album_id', albumIds)

          if (accessError) throw accessError
          accessData = access || []
        }
      }

      const mediaWithUrls = await Promise.all(
        mediaRows.map(async item => {
          const { data, error: urlError } = await supabase.storage
            .from(BUCKET)
            .createSignedUrl(item.file_path, 60 * 60)

          if (urlError) {
            console.warn('Could not create memory media URL:', urlError.message)
          }

          return { ...item, signedUrl: data?.signedUrl || '' }
        })
      )

      const enrichedAlbums = visibleAlbums.map(album => ({
        ...album,
        media: mediaWithUrls.filter(item => item.album_id === album.id),
        members: accessData.filter(item => item.album_id === album.id)
      }))

      let memberProfiles = []
      const memberIds = [...new Set(accessData.map(row => row.user_id))]

      if (isOwner && memberIds.length > 0) {
        const { data, error: memberError } = await supabase
          .from('public_profiles')
          .select('id, full_name, account_type, wilaya')
          .in('id', memberIds)

        if (memberError) throw memberError
        memberProfiles = data || []
      }

      const profileMap = new Map(memberProfiles.map(item => [item.id, item]))
      setAccessRows(accessData.map(row => ({
        ...row,
        profile: profileMap.get(row.user_id) || null
      })))
      setAlbums(enrichedAlbums)

      if (mayManage && associationId) {
        const { data: activityRows, error: activityError } = await supabase
          .from('volunteer_activities')
          .select('id, activity_title, activity_date, wilaya, status')
          .eq('association_id', associationId)
          .eq('status', 'confirmed')
          .order('activity_date', { ascending: false })

        if (activityError) throw activityError
        setActivities(activityRows || [])
      } else {
        setActivities([])
      }
    } catch (loadError) {
      console.error('Memory albums load error:', loadError)
      setAlbums([])
      setAccessRows([])
      setActivities([])
      setError(`${t.error}${loadError.message || 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }, [associationId, isOwner, mayManage, t.error])

  useEffect(() => {
    loadAlbums()
  }, [loadAlbums])

  async function createAlbum(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    if (!mayManage) {
      setError(isOwner ? t.approvedOnly : t.noPermission)
      return
    }

    if (!titleValue.trim() || !files.length) {
      setError(t.titleRequired)
      return
    }

    if (files.length > MAX_FILES) {
      setError(t.maxFiles)
      return
    }

    if (!consent) {
      setError(t.consentRequired)
      return
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(t.invalidType)
        return
      }
      if (file.type.startsWith('image/') && file.size > MAX_IMAGE_SIZE) {
        setError(t.tooLargeImage)
        return
      }
      if (file.type.startsWith('video/') && file.size > MAX_VIDEO_SIZE) {
        setError(t.tooLargeVideo)
        return
      }
    }

    setSaving(true)
    let createdAlbumId = null
    const uploadedPaths = []

    try {
      const selectedActivity = activities.find(item => String(item.id) === activityId)
      const albumPayload = {
        association_id: associationId,
        created_by: user.id,
        title: titleValue.trim(),
        description: description.trim() || null,
        visibility,
        moderation_status: 'pending',
        activity_id: selectedActivity ? selectedActivity.id : null,
        activity_date: activityDate || selectedActivity?.activity_date || null,
        wilaya: wilaya.trim() || selectedActivity?.wilaya || profile?.wilaya || null
      }

      const { data: album, error: albumError } = await supabase
        .from('memory_albums')
        .insert(albumPayload)
        .select('id')
        .single()

      if (albumError) throw albumError
      createdAlbumId = album.id

      const mediaRows = []
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index]
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const path = `${associationId}/${album.id}/${Date.now()}-${index}-${safeName}`

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(path, file, {
            cacheControl: '3600',
            upsert: false,
            contentType: file.type
          })

        if (uploadError) throw uploadError
        uploadedPaths.push(path)

        mediaRows.push({
          album_id: album.id,
          association_id: associationId,
          uploaded_by: user.id,
          file_path: path,
          media_type: file.type.startsWith('image/') ? 'image' : 'video',
          consent_confirmed: true,
          consent_confirmed_at: new Date().toISOString()
        })
      }

      const { error: mediaInsertError } = await supabase
        .from('memory_media')
        .insert(mediaRows)

      if (mediaInsertError) throw mediaInsertError

      setTitleValue('')
      setDescription('')
      setVisibility('public')
      setActivityDate('')
      setActivityId('')
      setFiles([])
      setConsent(false)
      setNotice(t.created)
      await loadAlbums()
    } catch (saveError) {
      console.error('Memory album create error:', saveError)

      if (uploadedPaths.length) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove(uploadedPaths)
        if (cleanupError) console.error('Memory upload cleanup error:', cleanupError)
      }

      if (createdAlbumId) {
        const { error: deleteError } = await supabase
          .from('memory_albums')
          .delete()
          .eq('id', createdAlbumId)
        if (deleteError) console.error('Memory album cleanup error:', deleteError)
      }

      setError(`${t.error}${saveError.message || 'Unknown error'}`)
    } finally {
      setSaving(false)
    }
  }

  async function searchMembers() {
    const query = memberQuery.trim()
    setMemberResults([])
    setError('')

    if (query.length < 2) return

    setAccessBusy(true)
    try {
      const { data, error: searchError } = await supabase
        .from('public_profiles')
        .select('id, full_name, account_type, wilaya')
        .ilike('full_name', `%${query}%`)
        .neq('id', associationId)
        .limit(8)

      if (searchError) throw searchError
      const existingIds = accessRows
        .filter(row => row.album_id === accessAlbumId)
        .map(row => row.user_id)
      setMemberResults((data || []).filter(item => !existingIds.includes(item.id)))
    } catch (searchError) {
      setError(`${t.error}${searchError.message || 'Unknown error'}`)
    } finally {
      setAccessBusy(false)
    }
  }

  async function grantAccess(memberId) {
    if (!mayManage || !accessAlbumId) return
    setAccessBusy(true)
    setError('')
    setNotice('')

    const { error: insertError } = await supabase
      .from('memory_album_access')
      .insert({
        album_id: accessAlbumId,
        user_id: memberId,
        granted_by: user.id
      })

    if (insertError) {
      setError(`${t.error}${insertError.message}`)
    } else {
      setNotice(t.accessAdded)
      setMemberResults(current => current.filter(item => item.id !== memberId))
      await loadAlbums()
    }
    setAccessBusy(false)
  }

  async function revokeAccess(albumId, memberId) {
    if (!mayManage) return
    setAccessBusy(true)
    setError('')
    setNotice('')

    const { error: deleteError } = await supabase
      .from('memory_album_access')
      .delete()
      .eq('album_id', albumId)
      .eq('user_id', memberId)

    if (deleteError) {
      setError(`${t.error}${deleteError.message}`)
    } else {
      setNotice(t.accessRemoved)
      await loadAlbums()
    }
    setAccessBusy(false)
  }

  function statusLabel(status) {
    if (status === 'approved') return t.approved
    if (status === 'rejected') return t.rejected
    return t.pending
  }

  if (loading) {
    return <div style={styles.state}>{t.loading}</div>
  }

  return (
    <section style={styles.container} dir={isArabic ? 'rtl' : 'ltr'}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.heading}>📸 {t.title}</h2>
          <p style={styles.subtitle}>{t.subtitle}</p>
        </div>
        <button type="button" style={styles.refreshButton} onClick={loadAlbums} disabled={saving}>
          {t.refresh}
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {notice && <div style={styles.notice}>{notice}</div>}

      {isOwner && !isApproved && (
        <div style={styles.warning}>{t.approvedOnly}</div>
      )}

      {mayManage && (
        <form style={styles.form} onSubmit={createAlbum}>
          <h3 style={styles.formHeading}>{t.create}</h3>

          <label style={styles.label}>
            {t.albumTitle}
            <input
              style={styles.input}
              value={titleValue}
              onChange={event => setTitleValue(event.target.value)}
              maxLength={120}
              required
            />
          </label>

          <label style={styles.label}>
            {t.description}
            <textarea
              style={styles.textarea}
              value={description}
              onChange={event => setDescription(event.target.value)}
              rows={3}
              maxLength={1500}
            />
          </label>

          <div style={styles.twoColumns}>
            <label style={styles.label}>
              {t.visibility}
              <select
                style={styles.input}
                value={visibility}
                onChange={event => setVisibility(event.target.value)}
              >
                <option value="public">{t.public}</option>
                <option value="private">{t.private}</option>
              </select>
            </label>

            <label style={styles.label}>
              {t.activity}
              <select
                style={styles.input}
                value={activityId}
                onChange={event => setActivityId(event.target.value)}
              >
                <option value="">{t.noActivity}</option>
                {activities.map(activity => (
                  <option key={activity.id} value={activity.id}>
                    {activity.activity_title} — {activity.activity_date}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div style={styles.twoColumns}>
            <label style={styles.label}>
              {t.wilaya}
              <input
                style={styles.input}
                value={wilaya}
                onChange={event => setWilaya(event.target.value)}
                maxLength={100}
              />
            </label>

            <label style={styles.label}>
              {t.activityDate}
              <input
                style={styles.input}
                type="date"
                value={activityDate}
                onChange={event => setActivityDate(event.target.value)}
              />
            </label>
          </div>

          <label style={styles.label}>
            {t.files}
            <input
              style={styles.fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
              multiple
              disabled={saving}
              onChange={event => setFiles(Array.from(event.target.files || []))}
            />
            <small style={styles.helper}>
              {files.length ? `${files.length} ${isArabic ? 'ملف/ملفات' : 'file(s)'}` : t.selectFiles}
              {' · '}{isArabic ? 'الصور حتى 10 MB والفيديوهات حتى 50 MB، بحد أقصى 8 ملفات.' : 'Images up to 10 MB, videos up to 50 MB, maximum 8 files.'}
            </small>
          </label>

          <label style={styles.consentLabel}>
            <input
              type="checkbox"
              checked={consent}
              onChange={event => setConsent(event.target.checked)}
              disabled={saving}
            />
            <span>{t.consent}</span>
          </label>

          <button type="submit" style={styles.submitButton} disabled={saving}>
            {saving ? t.saving : t.submit}
          </button>
        </form>
      )}

      {!mayManage && !isOwner && (
        <p style={styles.helper}>{t.ownerOnly}</p>
      )}

      {albums.length === 0 ? (
        <div style={styles.state}>{t.empty}</div>
      ) : (
        <div style={styles.albumList}>
          {albums.map(album => {
            const albumMembers = accessRows.filter(row => row.album_id === album.id)
            return (
              <article key={album.id} style={styles.albumCard}>
                <div style={styles.albumHeader}>
                  <div>
                    <h3 style={styles.albumTitle}>{album.title}</h3>
                    {album.description && <p style={styles.albumDescription}>{album.description}</p>}
                    <p style={styles.albumMeta}>
                      {album.wilaya || profile?.wilaya || ''}
                      {album.activity_date ? ` · ${album.activity_date}` : ''}
                      {album.activity_id ? ` · ${t.activityLinked}` : ''}
                    </p>
                  </div>
                  <div style={styles.badges}>
                    <span style={styles.statusBadge}>{statusLabel(album.moderation_status)}</span>
                    <span style={styles.visibilityBadge}>
                      {album.visibility === 'private' ? t.privateBadge : t.publicBadge}
                    </span>
                  </div>
                </div>

                <div style={styles.mediaGrid}>
                  {album.media.map(item => (
                    <div key={item.id} style={styles.mediaItem}>
                      {item.signedUrl ? (
                        item.media_type === 'video' ? (
                          <video src={item.signedUrl} controls preload="metadata" style={styles.media} />
                        ) : (
                          <a href={item.signedUrl} target="_blank" rel="noreferrer">
                            <img src={item.signedUrl} alt={album.title} loading="lazy" style={styles.media} />
                          </a>
                        )
                      ) : (
                        <div style={styles.mediaUnavailable}>{isArabic ? 'تعذر تحميل الملف' : 'Media unavailable'}</div>
                      )}
                    </div>
                  ))}
                </div>

                {mayManage && album.visibility === 'private' && (
                  <div style={styles.accessPanel}>
                    <button
                      type="button"
                      style={styles.secondaryButton}
                      onClick={() => {
                        setAccessAlbumId(accessAlbumId === album.id ? null : album.id)
                        setMemberQuery('')
                        setMemberResults([])
                      }}
                    >
                      {t.manageAccess}
                    </button>

                    {accessAlbumId === album.id && (
                      <div style={styles.accessContent}>
                        <div style={styles.searchRow}>
                          <input
                            style={styles.input}
                            value={memberQuery}
                            onChange={event => setMemberQuery(event.target.value)}
                            placeholder={t.searchMember}
                          />
                          <button type="button" style={styles.secondaryButton} onClick={searchMembers} disabled={accessBusy}>
                            {t.search}
                          </button>
                        </div>

                        {memberResults.length > 0 && memberResults.map(member => (
                          <div key={member.id} style={styles.memberRow}>
                            <span>{member.full_name} · {member.wilaya || ''}</span>
                            <button type="button" style={styles.smallButton} onClick={() => grantAccess(member.id)} disabled={accessBusy}>
                              {t.add}
                            </button>
                          </div>
                        ))}
                        {memberQuery.trim().length >= 2 && memberResults.length === 0 && !accessBusy && (
                          <p style={styles.helper}>{t.noMembers}</p>
                        )}

                        <h4 style={styles.membersHeading}>{t.authorized}</h4>
                        {albumMembers.length === 0 ? (
                          <p style={styles.helper}>{t.noAuthorized}</p>
                        ) : albumMembers.map(row => (
                          <div key={row.id} style={styles.memberRow}>
                            <span>{row.profile?.full_name || row.user_id}</span>
                            <button type="button" style={styles.removeButton} onClick={() => revokeAccess(album.id, row.user_id)} disabled={accessBusy}>
                              {t.remove}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', minWidth: 0 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' },
  heading: { margin: 0, fontSize: '22px', color: '#174b3a' },
  subtitle: { margin: '6px 0 0', color: '#65736d', lineHeight: 1.6 },
  refreshButton: { border: '1px solid #d0d9d4', background: '#fff', borderRadius: '8px', padding: '9px 13px', cursor: 'pointer' },
  form: { background: '#fff', border: '1px solid #dce5df', borderRadius: '12px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '13px' },
  formHeading: { margin: 0, color: '#174b3a' },
  label: { display: 'flex', flexDirection: 'column', gap: '7px', fontWeight: 600, color: '#34443c', minWidth: 0 },
  input: { width: '100%', minWidth: 0, boxSizing: 'border-box', border: '1px solid #cfd8d3', borderRadius: '8px', padding: '10px', font: 'inherit', background: '#fff' },
  textarea: { width: '100%', boxSizing: 'border-box', border: '1px solid #cfd8d3', borderRadius: '8px', padding: '10px', font: 'inherit', resize: 'vertical' },
  fileInput: { width: '100%', border: '1px dashed #9aafa3', borderRadius: '8px', padding: '12px', boxSizing: 'border-box', background: '#f8fbf9' },
  helper: { color: '#68756e', fontSize: '13px', lineHeight: 1.6, margin: 0 },
  twoColumns: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' },
  consentLabel: { display: 'flex', alignItems: 'flex-start', gap: '9px', color: '#3d4c44', fontSize: '14px', lineHeight: 1.6 },
  submitButton: { alignSelf: 'flex-start', border: 0, borderRadius: '8px', padding: '12px 18px', background: '#176b4d', color: '#fff', fontWeight: 700, cursor: 'pointer' },
  secondaryButton: { border: '1px solid #cbd8d0', borderRadius: '8px', background: '#f6faf7', color: '#20533e', padding: '9px 12px', cursor: 'pointer' },
  error: { background: '#fff0f0', color: '#a12626', border: '1px solid #f2caca', padding: '11px', borderRadius: '8px', overflowWrap: 'anywhere' },
  notice: { background: '#edf8f0', color: '#21633e', border: '1px solid #cce8d3', padding: '11px', borderRadius: '8px' },
  warning: { background: '#fff8e8', color: '#805b12', border: '1px solid #f0dfb5', padding: '12px', borderRadius: '8px', lineHeight: 1.7 },
  state: { background: '#fff', border: '1px solid #e0e6e2', borderRadius: '10px', padding: '24px', textAlign: 'center', color: '#68756e' },
  albumList: { display: 'flex', flexDirection: 'column', gap: '14px' },
  albumCard: { background: '#fff', border: '1px solid #dce5df', borderRadius: '12px', padding: '16px', minWidth: 0 },
  albumHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' },
  albumTitle: { margin: 0, color: '#243d31', fontSize: '18px' },
  albumDescription: { color: '#56645c', lineHeight: 1.7, whiteSpace: 'pre-wrap' },
  albumMeta: { color: '#77837c', fontSize: '12px' },
  badges: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  statusBadge: { background: '#fff3d9', color: '#805b12', borderRadius: '20px', padding: '5px 9px', fontSize: '12px' },
  visibilityBadge: { background: '#eaf2ed', color: '#315b45', borderRadius: '20px', padding: '5px 9px', fontSize: '12px' },
  mediaGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '9px', marginTop: '12px' },
  mediaItem: { minWidth: 0, background: '#f1f4f2', borderRadius: '8px', overflow: 'hidden', minHeight: '120px' },
  media: { display: 'block', width: '100%', maxHeight: '360px', minHeight: '120px', objectFit: 'contain', background: '#111' },
  mediaUnavailable: { padding: '30px 10px', textAlign: 'center', color: '#6c7770' },
  accessPanel: { borderTop: '1px solid #e7ece8', marginTop: '14px', paddingTop: '13px' },
  accessContent: { marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '9px' },
  searchRow: { display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px' },
  memberRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '8px 0', borderBottom: '1px solid #edf0ee', fontSize: '14px' },
  smallButton: { border: 0, borderRadius: '7px', padding: '7px 11px', background: '#176b4d', color: '#fff', cursor: 'pointer' },
  removeButton: { border: '1px solid #edcaca', borderRadius: '7px', padding: '7px 11px', background: '#fff5f5', color: '#9e3030', cursor: 'pointer' },
  membersHeading: { margin: '8px 0 0', color: '#34443c' }
}
