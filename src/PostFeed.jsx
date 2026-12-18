import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'

const POST_MEDIA_BUCKET = 'post-media'
const LEGACY_MEDIA_BUCKET = 'volunteer-media'

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime'
]

export default function PostFeed({
  profile,
  user,
  ar = true,
  authorId = null,
  authorIds = null,
  publicOnly = false,
  showComposer = true,
  title = null,
  mediaOnly = false,
  publicPreview = false
}) {
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [selectedFiles, setSelectedFiles] = useState([])
  const [previewUrls, setPreviewUrls] = useState([])
  const previewUrlsRef = useRef([])
  const [lightboxImage, setLightboxImage] = useState(null)
  const [visibility, setVisibility] = useState('public')
  const [memoryConsent, setMemoryConsent] = useState(false)
  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState('')
  const [commentTexts, setCommentTexts] = useState({})
  const [sendingComment, setSendingComment] = useState(null)

  const [editingPostId, setEditingPostId] = useState(null)
  const [editVisibility, setEditVisibility] = useState('public')
  const [editMemoryConsent, setEditMemoryConsent] = useState(false)
  const [savingPrivacy, setSavingPrivacy] = useState(false)

  const canCreate =
    showComposer &&
    Boolean(user?.id) &&
    profile?.id === user.id &&
    !publicPreview

  const text = {
    write: ar ? 'ماذا تريد أن تشارك؟' : 'What would you like to share?',
    publish: ar ? 'نشر المنشور' : 'Publish post',
    publishing: ar ? 'جارٍ النشر...' : 'Publishing...',
    posts: ar ? 'منشورات المجتمع' : 'Community posts',
    update: ar ? 'تحديث المنشورات' : 'Refresh posts',
    like: ar ? 'إعجاب' : 'Like',
    unlike: ar ? 'إلغاء الإعجاب' : 'Unlike',
    comments: ar ? 'التعليقات' : 'Comments',
    comment: ar ? 'اكتب تعليقاً...' : 'Write a comment...',
    send: ar ? 'إرسال' : 'Send',
    noPosts: ar ? 'لا توجد منشورات حتى الآن.' : 'No posts yet.',
    noMedia: ar
      ? 'لا توجد صور أو فيديوهات موافق على عرضها في ذاكرة التطوع حتى الآن.'
      : 'No approved photos or videos yet.',
    image: ar ? 'إضافة صور أو فيديوهات' : 'Add photos or videos',
    loading: ar ? 'جارٍ تحميل المنشورات...' : 'Loading posts...',
    login: ar ? 'يجب تسجيل الدخول أولاً.' : 'Please sign in first.',
    success: ar ? 'تم نشر المنشور بنجاح.' : 'Post published successfully.',
    error: ar ? 'حدث خطأ أثناء تنفيذ العملية.' : 'An error occurred.',
    fileSize: ar
      ? 'حجم الصورة الأقصى 10 ميغابايت والفيديو 50 ميغابايت.'
      : 'Maximum image size is 10 MB and video size is 50 MB.',
    invalidFile: ar
      ? 'نوع الملف غير مدعوم. اختر JPG أو PNG أو WEBP أو MP4 أو WEBM أو MOV.'
      : 'Unsupported file type. Choose JPG, PNG, WEBP, MP4, WEBM or MOV.',
    empty: ar
      ? 'اكتب نصاً أو اختر صورة أو فيديو.'
      : 'Write something or select media.',
    uploadError: ar
      ? 'تم إنشاء المنشور، لكن تعذر رفع بعض الملفات.'
      : 'Post created, but some media files could not be uploaded.',
    public: ar
      ? 'عام — يمكن للمستخدمين رؤيته'
      : 'Public — visible to users',
    private: ar
      ? 'خاص — يظهر لك فقط'
      : 'Private — visible only to you',
    memoryConsent: ar
      ? 'أوافق على عرض الصور والفيديوهات المرفقة بهذا المنشور في ذاكرة التطوع العامة.'
      : 'I agree to display the photos and videos attached to this post in the public Volunteer Memory.',
    memoryNote: ar
      ? 'لن تظهر الوسائط في ذاكرة التطوع إلا بعد موافقتك، ويجب أن تكون المشاركة عامة.'
      : 'Media will appear in Volunteer Memory only with your consent, and the post must be public.',
    editPrivacy: ar ? 'تعديل الخصوصية' : 'Edit privacy',
    savePrivacy: ar ? 'حفظ التعديل' : 'Save changes',
    cancel: ar ? 'إلغاء' : 'Cancel',
    privacyUpdated: ar
      ? 'تم تحديث خصوصية المنشور بنجاح.'
      : 'Post privacy updated successfully.',
    privacyError: ar
      ? 'تعذر تحديث خصوصية المنشور.'
      : 'Could not update post privacy.',
    privateLabel: ar ? '🔒 خاص' : '🔒 Private',
    publicLabel: ar ? '🌐 عام' : '🌐 Public',
    remove: ar ? 'حذف' : 'Remove',
    selected: ar ? 'الملفات المختارة' : 'Selected files',
    preview: ar ? 'معاينة الصورة' : 'Image preview',
    close: ar ? 'إغلاق' : 'Close'
  }

  const formatDate = (date) => {
    if (!date) return ''
    return new Date(date).toLocaleString(ar ? 'ar-DZ' : 'en-US')
  }

  // تحرير روابط المعاينة المؤقتة عند إغلاق المكوّن.
  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach(item => URL.revokeObjectURL(item.url))
    }
  }, [])

  // إغلاق عارض الصور بزر Escape.
  useEffect(() => {
    if (!lightboxImage) return undefined

    const handleKeyDown = event => {
      if (event.key === 'Escape') setLightboxImage(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxImage])

  async function makeMediaUrl(item) {
    const bucket = item.storage_bucket || LEGACY_MEDIA_BUCKET

    if (bucket === POST_MEDIA_BUCKET) {
      const { data, error: signedUrlError } = await supabase.storage
        .from(POST_MEDIA_BUCKET)
        .createSignedUrl(item.file_path, 60 * 60)

      if (signedUrlError) {
        console.error('Post media signed URL error:', signedUrlError)
        return ''
      }

      return data?.signedUrl || ''
    }

    const { data } = supabase.storage
      .from(LEGACY_MEDIA_BUCKET)
      .getPublicUrl(item.file_path)

    return data?.publicUrl || ''
  }

  async function loadPosts() {
    setLoading(true)
    setError('')

    try {
      let query = supabase
        .from('posts')
        .select(`
          id,
          author_id,
          content,
          created_at,
          visibility,
          include_in_memory,
          memory_consent_at
        `)
        .order('created_at', { ascending: false })

      if (authorId) query = query.eq('author_id', authorId)

      if (Array.isArray(authorIds)) {
        if (authorIds.length === 0) {
          setPosts([])
          return
        }
        query = query.in('author_id', authorIds)
      }

      if (publicPreview || publicOnly) {
        query = query.eq('visibility', 'public')
      }

      if (mediaOnly) {
        query = query
          .eq('visibility', 'public')
          .eq('include_in_memory', true)
          .not('memory_consent_at', 'is', null)
      }

      const { data: postRows, error: postsError } = await query
      if (postsError) throw postsError

      const rows = postRows || []
      if (rows.length === 0) {
        setPosts([])
        return
      }

      const postIds = rows.map(post => post.id)
      const postAuthorIds = [...new Set(rows.map(post => post.author_id))]

      const [profilesResult, likesResult, commentsResult, mediaResult] =
        await Promise.all([
          supabase
            .from('public_profiles')
            .select('id, full_name, account_type, wilaya, avatar_path, verification_status')
            .in('id', postAuthorIds),
          supabase
            .from('post_likes')
            .select('post_id, user_id')
            .in('post_id', postIds),
          supabase
            .from('post_comments')
            .select('id, post_id, user_id, content, created_at')
            .in('post_id', postIds)
            .order('created_at', { ascending: true }),
          supabase
            .from('post_media')
            .select('id, post_id, uploader_id, file_path, media_type, created_at, storage_bucket')
            .in('post_id', postIds)
        ])

      if (profilesResult.error) throw profilesResult.error
      if (likesResult.error) throw likesResult.error
      if (commentsResult.error) throw commentsResult.error
      if (mediaResult.error) throw mediaResult.error

      const profiles = profilesResult.data || []
      const likes = likesResult.data || []
      const comments = commentsResult.data || []
      const media = mediaResult.data || []
      const commentUserIds = [...new Set(comments.map(comment => comment.user_id))]

      let commentProfiles = []
      if (commentUserIds.length > 0) {
        const { data, error: commentProfilesError } = await supabase
          .from('public_profiles')
          .select('id, full_name, avatar_path')
          .in('id', commentUserIds)

        if (commentProfilesError) throw commentProfilesError
        commentProfiles = data || []
      }

      const enrichedPosts = await Promise.all(
        rows.map(async post => {
          const author = profiles.find(item => item.id === post.author_id)
          const postLikes = likes.filter(item => item.post_id === post.id)
          const postComments = comments
            .filter(item => item.post_id === post.id)
            .map(comment => ({
              ...comment,
              author: commentProfiles.find(item => item.id === comment.user_id)
            }))

          const postMediaRows = media.filter(item => item.post_id === post.id)
          const postMedia = await Promise.all(
            postMediaRows.map(async item => ({
              ...item,
              url: await makeMediaUrl(item)
            }))
          )

          return {
            ...post,
            author,
            likes: postLikes,
            comments: postComments,
            media: postMedia.filter(item => item.url),
            likedByMe: postLikes.some(item => item.user_id === user?.id)
          }
        })
      )

      setPosts(
        mediaOnly
          ? enrichedPosts.filter(post => post.media?.length > 0)
          : enrichedPosts
      )
    } catch (err) {
      console.error('PostFeed load error:', err)
      setError(err.message || text.error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPosts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authorId, authorIds, user?.id, mediaOnly, publicPreview, publicOnly])

  function handleFilesChange(event) {
    const files = Array.from(event.target.files || [])
    if (!files.length) return

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(text.invalidFile)
        event.target.value = ''
        return
      }

      const isVideo = file.type.startsWith('video/')
      const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024

      if (file.size > maxSize) {
        setError(text.fileSize)
        event.target.value = ''
        return
      }
    }

    const newFiles = files.map(file => ({
      file,
      url: URL.createObjectURL(file),
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`
    }))

    setSelectedFiles(previous => [...previous, ...files])
    setPreviewUrls(previous => {
      const next = [...previous, ...newFiles]
      previewUrlsRef.current = next
      return next
    })
    setError('')
    // السماح باختيار الملف نفسه مرة أخرى بعد حذفه.
    event.target.value = ''
  }

  function removeSelectedFile(index) {
    const preview = previewUrls[index]
    if (preview?.url) URL.revokeObjectURL(preview.url)

    setSelectedFiles(previous => previous.filter((_, i) => i !== index))
    setPreviewUrls(previous => {
      const next = previous.filter((_, i) => i !== index)
      previewUrlsRef.current = next
      return next
    })
  }

  function clearSelectedFiles() {
    previewUrlsRef.current.forEach(item => URL.revokeObjectURL(item.url))
    previewUrlsRef.current = []
    setSelectedFiles([])
    setPreviewUrls([])
    const fileInput = document.getElementById('post-media-input')
    if (fileInput) fileInput.value = ''
  }

  async function createPost(event) {
    event.preventDefault()

    if (!user?.id) {
      setError(text.login)
      return
    }

    if (!content.trim()) {
      setError(
        ar
          ? 'يرجى كتابة نص للمنشور قبل النشر.'
          : 'Please enter post text before publishing.'
      )
      return
    }

    const includeInMemory = visibility === 'public' && memoryConsent

    setPublishing(true)
    setError('')

    try {
      const { data: newPost, error: postError } = await supabase
        .from('posts')
        .insert({
          author_id: user.id,
          content: content.trim(),
          visibility,
          include_in_memory: includeInMemory,
          memory_consent_at: includeInMemory ? new Date().toISOString() : null
        })
        .select('id')
        .single()

      if (postError) throw postError

      let uploadFailed = false

      for (let index = 0; index < selectedFiles.length; index++) {
        const file = selectedFiles[index]
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const filePath =
          `${user.id}/posts/${newPost.id}/${Date.now()}-${index}-${safeName}`

        const { error: uploadError } = await supabase.storage
          .from(POST_MEDIA_BUCKET)
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
            contentType: file.type
          })

        if (uploadError) {
          console.error('Media upload error:', uploadError)
          uploadFailed = true
          continue
        }

        const mediaType = file.type.startsWith('video/') ? 'video' : 'image'
        const { error: mediaError } = await supabase
          .from('post_media')
          .insert({
            post_id: newPost.id,
            uploader_id: user.id,
            file_path: filePath,
            media_type: mediaType,
            storage_bucket: POST_MEDIA_BUCKET
          })

        if (mediaError) {
          console.error('Media record error:', mediaError)
          uploadFailed = true

          const { error: cleanupError } = await supabase.storage
            .from(POST_MEDIA_BUCKET)
            .remove([filePath])

          if (cleanupError) {
            console.error('Orphan media cleanup error:', cleanupError)
          }
        }
      }

      setContent('')
      clearSelectedFiles()
      setVisibility('public')
      setMemoryConsent(false)

      await loadPosts()

      if (uploadFailed) {
        setError(text.uploadError)
      } else {
        alert(text.success)
      }
    } catch (err) {
      console.error('Create post error:', err)
      setError(err.message || text.error)
    } finally {
      setPublishing(false)
    }
  }

  function startPrivacyEdit(post) {
    if (post.author_id !== user?.id) return

    setEditingPostId(post.id)
    setEditVisibility(post.visibility || 'public')
    setEditMemoryConsent(
      post.visibility === 'public' &&
      post.include_in_memory === true &&
      Boolean(post.memory_consent_at)
    )
    setError('')
  }

  function cancelPrivacyEdit() {
    setEditingPostId(null)
    setEditVisibility('public')
    setEditMemoryConsent(false)
  }

  async function savePrivacy(post) {
    if (!user?.id || post.author_id !== user.id) {
      setError(text.login)
      return
    }

    setSavingPrivacy(true)
    setError('')

    const includeInMemory = editVisibility === 'public' && editMemoryConsent

    try {
      const { error: updateError } = await supabase
        .from('posts')
        .update({
          visibility: editVisibility,
          include_in_memory: includeInMemory,
          memory_consent_at: includeInMemory
            ? (post.memory_consent_at || new Date().toISOString())
            : null
        })
        .eq('id', post.id)
        .eq('author_id', user.id)

      if (updateError) throw updateError

      setEditingPostId(null)
      setEditVisibility('public')
      setEditMemoryConsent(false)
      await loadPosts()
      alert(text.privacyUpdated)
    } catch (err) {
      console.error('Privacy update error:', err)
      setError(`${text.privacyError} ${err.message || ''}`)
    } finally {
      setSavingPrivacy(false)
    }
  }

  async function toggleLike(post) {
    if (!user?.id) {
      setError(text.login)
      return
    }

    try {
      if (post.likedByMe) {
        const { error: deleteError } = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', user.id)
        if (deleteError) throw deleteError
      } else {
        const { error: insertError } = await supabase
          .from('post_likes')
          .insert({ post_id: post.id, user_id: user.id })
        if (insertError) throw insertError
      }

      await loadPosts()
    } catch (err) {
      console.error('Like error:', err)
      setError(err.message || text.error)
    }
  }

  async function addComment(postId) {
    if (!user?.id) {
      setError(text.login)
      return
    }

    const comment = (commentTexts[postId] || '').trim()
    if (!comment) return

    setSendingComment(postId)
    setError('')

    try {
      const { error: commentError } = await supabase
        .from('post_comments')
        .insert({
          post_id: postId,
          user_id: user.id,
          content: comment
        })

      if (commentError) throw commentError

      setCommentTexts(previous => ({ ...previous, [postId]: '' }))
      await loadPosts()
    } catch (err) {
      console.error('Comment error:', err)
      setError(err.message || text.error)
    } finally {
      setSendingComment(null)
    }
  }

  const styles = {
    container: {
      width: '100%',
      maxWidth: '900px',
      margin: '0 auto',
      direction: ar ? 'rtl' : 'ltr'
    },
    card: {
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '14px',
      padding: '16px',
      marginBottom: '16px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
    },
    button: {
      border: 'none',
      borderRadius: '9px',
      padding: '10px 15px',
      cursor: 'pointer',
      fontWeight: '600'
    },
    input: {
      width: '100%',
      padding: '12px',
      border: '1px solid #d1d5db',
      borderRadius: '9px',
      boxSizing: 'border-box',
      fontSize: '15px'
    },
    avatar: {
      width: '45px',
      height: '45px',
      borderRadius: '50%',
      objectFit: 'cover',
      background: '#e5e7eb'
    }
  }

  return (
    <div style={styles.container}>
      <h2 style={{ marginBottom: '18px', color: '#173f35' }}>
        {title || text.posts}
      </h2>

      {canCreate && (
        <form onSubmit={createPost} style={styles.card}>
          <textarea
            value={content}
            onChange={event => setContent(event.target.value)}
            placeholder={text.write}
            rows={3}
            style={{ ...styles.input, resize: 'vertical', marginBottom: '12px' }}
          />

          <div style={{ marginBottom: '12px' }}>
            <label
              htmlFor="post-visibility"
              style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}
            >
              {ar ? 'خصوصية المنشور' : 'Post visibility'}
            </label>
            <select
              id="post-visibility"
              value={visibility}
              onChange={event => {
                const nextVisibility = event.target.value
                setVisibility(nextVisibility)
                if (nextVisibility === 'private') setMemoryConsent(false)
              }}
              style={styles.input}
            >
              <option value="public">{text.public}</option>
              <option value="private">{text.private}</option>
            </select>
          </div>

          {visibility === 'public' && (
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <input
                  type="checkbox"
                  checked={memoryConsent}
                  onChange={event => setMemoryConsent(event.target.checked)}
                  style={{ marginTop: '4px' }}
                />
                <span>{text.memoryConsent}</span>
              </label>
              <small style={{ display: 'block', color: '#666', marginTop: '5px' }}>
                {text.memoryNote}
              </small>
            </div>
          )}

          <div style={{ marginBottom: '12px' }}>
            <label
              htmlFor="post-media-input"
              style={{
                ...styles.button,
                display: 'inline-block',
                background: '#eef6f1',
                color: '#176b4d'
              }}
            >
              📷 {text.image}
            </label>
            <input
              id="post-media-input"
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
              multiple
              onChange={handleFilesChange}
              style={{ display: 'none' }}
            />
          </div>

          {previewUrls.length > 0 && (
            <div style={{ marginBottom: '14px' }}>
              <strong style={{ display: 'block', marginBottom: '9px' }}>
                {text.selected} ({previewUrls.length})
              </strong>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(115px, 1fr))',
                  gap: '10px'
                }}
              >
                {previewUrls.map((item, index) => {
                  const isVideo = item.file?.type?.startsWith('video/') ||
                    selectedFiles[index]?.type?.startsWith('video/')
                  return (
                    <div
                      key={item.id}
                      style={{
                        position: 'relative',
                        border: '1px solid #dce5df',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        background: '#f8faf9'
                      }}
                    >
                      {isVideo ? (
                        <video
                          src={item.url}
                          controls
                          muted
                          playsInline
                          style={{ width: '100%', height: '105px', objectFit: 'cover' }}
                        />
                      ) : (
                        <img
                          src={item.url}
                          alt=""
                          style={{
                            width: '100%',
                            height: '105px',
                            objectFit: 'cover',
                            display: 'block',
                            cursor: 'zoom-in'
                          }}
                          onClick={() => setLightboxImage(item.url)}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => removeSelectedFile(index)}
                        disabled={publishing}
                        style={{
                          ...styles.button,
                          position: 'absolute',
                          top: '5px',
                          insetInlineEnd: '5px',
                          padding: '5px 8px',
                          background: 'rgba(180,35,24,0.94)',
                          color: '#fff',
                          fontSize: '12px'
                        }}
                      >
                        ✕ {text.remove}
                      </button>
                      <div
                        title={selectedFiles[index]?.name}
                        style={{
                          padding: '5px',
                          fontSize: '11px',
                          overflow: 'hidden',
                          whiteSpace: 'nowrap',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {selectedFiles[index]?.name}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={publishing}
            style={{
              ...styles.button,
              background: '#176b4d',
              color: '#fff',
              opacity: publishing ? 0.6 : 1
            }}
          >
            {publishing ? text.publishing : text.publish}
          </button>
        </form>
      )}

      {error && (
        <div style={{ ...styles.card, color: '#b42318', background: '#fff4f2' }}>
          {error}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '14px'
        }}
      >
        <h3 style={{ margin: 0 }}>{text.posts}</h3>
        <button
          onClick={loadPosts}
          style={{ ...styles.button, background: '#eef6f1', color: '#176b4d' }}
        >
          ↻ {text.update}
        </button>
      </div>

      {loading && <p>{text.loading}</p>}

      {!loading && posts.length === 0 && (
        <div style={styles.card}>{mediaOnly ? text.noMedia : text.noPosts}</div>
      )}

      {posts.map(post => (
        <article key={post.id} style={styles.card}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '12px'
            }}
          >
            {post.author?.avatar_path ? (
              <img
                src={supabase.storage.from(LEGACY_MEDIA_BUCKET).getPublicUrl(post.author.avatar_path).data.publicUrl}
                alt=""
                style={styles.avatar}
              />
            ) : (
              <div
                style={{
                  ...styles.avatar,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                👤
              </div>
            )}

            <div>
              <strong>
                {post.author?.full_name || (ar ? 'مستخدم' : 'User')}
                {post.author?.verification_status === 'verified' && ' ✓'}
              </strong>
              <div style={{ fontSize: '12px', color: '#777', marginTop: '4px' }}>
                {post.author?.account_type === 'association'
                  ? (ar ? 'جمعية' : 'Association')
                  : (ar ? 'متطوع' : 'Volunteer')}
                {post.author?.wilaya ? ` · ${post.author.wilaya}` : ''}
                {' · '}
                {formatDate(post.created_at)}
                {post.visibility === 'private'
                  ? (ar ? ' · 🔒 خاص' : ' · 🔒 Private')
                  : ''}
              </div>
            </div>
          </div>

          {post.content && (
            <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8', margin: '10px 0 14px' }}>
              {post.content}
            </p>
          )}

          {post.media?.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: post.media.length === 1
                  ? '1fr'
                  : 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '8px',
                marginBottom: '14px'
              }}
            >
              {post.media.map(item => (
                <div key={item.id}>
                  {item.media_type === 'video' ? (
                    <video
                      src={item.url}
                      controls
                      playsInline
                      style={{
                        width: '100%',
                        maxHeight: '420px',
                        borderRadius: '10px',
                        background: '#000'
                      }}
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt=""
                      loading="lazy"
                      onClick={() => setLightboxImage(item.url)}
                      title={text.preview}
                      style={{
                        width: '100%',
                        maxHeight: '420px',
                        objectFit: 'contain',
                        borderRadius: '10px',
                        background: '#f3f4f6',
                        cursor: 'zoom-in'
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {user?.id === post.author_id && !mediaOnly && !publicPreview && (
            <div style={{ marginBottom: '12px' }}>
              {editingPostId !== post.id ? (
                <button
                  type="button"
                  onClick={() => startPrivacyEdit(post)}
                  style={{ ...styles.button, background: '#eef6f1', color: '#176b4d' }}
                >
                  ⚙️ {text.editPrivacy}
                </button>
              ) : (
                <div
                  style={{
                    border: '1px solid #d1e5d9',
                    borderRadius: '10px',
                    padding: '12px',
                    background: '#f8fcf9'
                  }}
                >
                  <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px' }}>
                    {ar ? 'اختر خصوصية المنشور' : 'Choose post visibility'}
                  </label>
                  <select
                    value={editVisibility}
                    onChange={event => {
                      const nextVisibility = event.target.value
                      setEditVisibility(nextVisibility)
                      if (nextVisibility === 'private') setEditMemoryConsent(false)
                    }}
                    style={styles.input}
                    disabled={savingPrivacy}
                  >
                    <option value="public">{text.public}</option>
                    <option value="private">{text.private}</option>
                  </select>

                  {editVisibility === 'public' && (
                    <div style={{ marginTop: '12px' }}>
                      <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                        <input
                          type="checkbox"
                          checked={editMemoryConsent}
                          onChange={event => setEditMemoryConsent(event.target.checked)}
                          disabled={savingPrivacy}
                          style={{ marginTop: '4px' }}
                        />
                        <span>{text.memoryConsent}</span>
                      </label>
                      <small style={{ display: 'block', color: '#666', marginTop: '5px' }}>
                        {text.memoryNote}
                      </small>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => savePrivacy(post)}
                      disabled={savingPrivacy}
                      style={{
                        ...styles.button,
                        background: '#176b4d',
                        color: '#fff',
                        opacity: savingPrivacy ? 0.6 : 1
                      }}
                    >
                      {savingPrivacy
                        ? (ar ? 'جارٍ الحفظ...' : 'Saving...')
                        : `💾 ${text.savePrivacy}`}
                    </button>
                    <button
                      type="button"
                      onClick={cancelPrivacyEdit}
                      disabled={savingPrivacy}
                      style={{ ...styles.button, background: '#e5e7eb', color: '#333' }}
                    >
                      {text.cancel}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              gap: '18px',
              borderTop: '1px solid #eee',
              borderBottom: '1px solid #eee',
              padding: '10px 0',
              marginBottom: '12px',
              flexWrap: 'wrap'
            }}
          >
            <button
              onClick={() => toggleLike(post)}
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: post.likedByMe ? '#176b4d' : '#555',
                fontWeight: '600'
              }}
            >
              {post.likedByMe ? '❤️' : '🤍'} {post.likedByMe ? text.unlike : text.like}
              {' ('}{post.likes.length}{')'}
            </button>
            <span style={{ color: '#555' }}>
              💬 {text.comments} ({post.comments.length})
            </span>
          </div>

          <div>
            {post.comments.map(comment => (
              <div
                key={comment.id}
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginBottom: '10px',
                  alignItems: 'flex-start'
                }}
              >
                {comment.author?.avatar_path ? (
                  <img
                    src={supabase.storage.from(LEGACY_MEDIA_BUCKET).getPublicUrl(comment.author.avatar_path).data.publicUrl}
                    alt=""
                    style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  <span>👤</span>
                )}
                <div
                  style={{
                    background: '#f3f4f6',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    flex: 1
                  }}
                >
                  <strong style={{ fontSize: '13px' }}>
                    {comment.author?.full_name || (ar ? 'مستخدم' : 'User')}
                  </strong>
                  <div style={{ marginTop: '4px', whiteSpace: 'pre-wrap' }}>
                    {comment.content}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {user?.id && !publicPreview && (
            <form
              onSubmit={event => {
                event.preventDefault()
                addComment(post.id)
              }}
              style={{ display: 'flex', gap: '8px', marginTop: '12px' }}
            >
              <input
                value={commentTexts[post.id] || ''}
                onChange={event =>
                  setCommentTexts(previous => ({
                    ...previous,
                    [post.id]: event.target.value
                  }))
                }
                placeholder={text.comment}
                style={styles.input}
              />
              <button
                type="submit"
                disabled={sendingComment === post.id}
                style={{ ...styles.button, background: '#176b4d', color: '#fff' }}
              >
                {text.send}
              </button>
            </form>
          )}
        </article>
      ))}

      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={text.preview}
          onClick={() => setLightboxImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: 'rgba(0,0,0,0.88)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            cursor: 'zoom-out'
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label={text.close}
            style={{
              position: 'absolute',
              top: '18px',
              insetInlineEnd: '18px',
              border: 'none',
              borderRadius: '50%',
              width: '42px',
              height: '42px',
              background: '#fff',
              color: '#111',
              fontSize: '24px',
              cursor: 'pointer'
            }}
          >
            ×
          </button>
          <img
            src={lightboxImage}
            alt=""
            onClick={event => event.stopPropagation()}
            style={{
              maxWidth: '95vw',
              maxHeight: '90vh',
              objectFit: 'contain',
              borderRadius: '8px',
              cursor: 'default'
            }}
          />
        </div>
      )}
    </div>
  )
}
