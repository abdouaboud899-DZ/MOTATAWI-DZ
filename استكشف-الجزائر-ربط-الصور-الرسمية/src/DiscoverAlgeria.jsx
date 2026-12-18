import { useEffect, useMemo, useState } from 'react'
import './DiscoverAlgeria.css'
import { supabase } from './supabase'
import wilayaImages from './wilayaImages.json'
import officialTourismImages from './algerianOfficialTourismImages.json'
import algeriaLandmarks from './algeriaLandmarks.json'

// صور من مكتبة وزارة السياحة الجزائرية؛ تُستخدم كبديل عند غياب صورة محلية للولاية.
function getWilayaImage(wilaya) {
  return wilayaImages[wilaya] || officialTourismImages[wilaya] || null
}

const wilayas = [
  'أدرار',
  'الشلف',
  'الأغواط',
  'أم البواقي',
  'باتنة',
  'بجاية',
  'بسكرة',
  'بشار',
  'البليدة',
  'البويرة',
  'تمنراست',
  'تبسة',
  'تلمسان',
  'تيارت',
  'تيزي وزو',
  'الجزائر',
  'الجلفة',
  'جيجل',
  'سطيف',
  'سعيدة',
  'سكيكدة',
  'سيدي بلعباس',
  'عنابة',
  'قالمة',
  'قسنطينة',
  'المدية',
  'مستغانم',
  'المسيلة',
  'معسكر',
  'ورقلة',
  'وهران',
  'البيض',
  'إليزي',
  'برج بوعريريج',
  'بومرداس',
  'الطارف',
  'تندوف',
  'تيسمسيلت',
  'الوادي',
  'خنشلة',
  'سوق أهراس',
  'تيبازة',
  'ميلة',
  'عين الدفلى',
  'النعامة',
  'عين تموشنت',
  'غرداية',
  'غليزان',
  'تيميمون',
  'برج باجي مختار',
  'أولاد جلال',
  'بني عباس',
  'عين صالح',
  'عين قزام',
  'تقرت',
  'جانت',
  'المغير',
  'المنيعة',
  'أفلو',
  'بريكة',
  'القنطرة',
  'بئر العاتر',
  'العريشة',
  'قصر الشلالة',
  'عين وسارة',
  'مسعد',
  'قصر البخاري',
  'بوسعادة',
  'الأبيض سيدي الشيخ'
]

const regions = {
  'الشرق': [
    'أم البواقي','باتنة','بجاية','تبسة','جيجل','سطيف','سكيكدة',
    'عنابة','قالمة','قسنطينة','الطارف','خنشلة','سوق أهراس','ميلة',
    'برج بوعريريج','بريكة','القنطرة','بئر العاتر'
  ],
  'الغرب': [
    'الشلف','تلمسان','تيارت','سعيدة','سيدي بلعباس','مستغانم',
    'معسكر','وهران','تيسمسيلت','عين الدفلى','النعامة',
    'عين تموشنت','غليزان','الأبيض سيدي الشيخ','قصر الشلالة','العريشة'
  ],
  'الوسط': [
    'البليدة','البويرة','الجزائر','الجلفة','تيزي وزو','المدية',
    'المسيلة','بومرداس','تيبازة','أولاد جلال','آفلو',
    'مسعد','عين وسارة','بوسعادة','قصر البخاري'
  ],
  'الجنوب': [
    'أدرار','الأغواط','بسكرة','بشار','تمنراست','ورقلة','البيض',
    'إليزي','تندوف','الوادي','غرداية','تيميمون',
    'برج باجي مختار','بني عباس','عين صالح','عين قزام',
    'تقرت','جانت','المغير','المنيعة'
  ]
}

const landmarks = Object.values(algeriaLandmarks).flat()
const featuredLandmarks = [
  { id: 'featured-great-mosque', name: 'جامع الجزائر الأعظم', location: 'الجزائر العاصمة', image: 'https://mosqpedia.org/wp-content/uploads/2024/08/YqArNU8bQlQCEkxdzmMZ67sulKKJOd0kK51SjP8h.jpeg' },
  { id: 'featured-maqam', name: 'مقام الشهيد', location: 'الجزائر العاصمة', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Maqam_Echahid.jpg/960px-Maqam_Echahid.jpg' },
  { id: 'featured-bridges', name: 'جسور قسنطينة', location: 'قسنطينة', image: 'https://images.squarespace-cdn.com/content/v1/620b705876b230130e2b3710/87555739-3b6a-4b64-9e96-3aaea4a2099c/shutterstock_84067111.jpg?format=1500w' }
]

const cityDetails = {
  'أولاد جلال': [
    {
      name: 'سيدي خالد',
      description: 'مدينة جزائرية عريقة تابعة لولاية أولاد جلال، تتميز بتاريخها المحلي وتراثها الاجتماعي والثقافي.',
      category: 'مدينة وتراث'
    }
  ]
}

const labels = {
  ar: {
    eyebrow: 'اكتشف الجزائر',
    title: 'الجزائر... أرض التاريخ والجمال',
    subtitle: 'رحلة عبر الولايات والمدن والمعالم والذاكرة التطوعية.',
    wilayas: 'الولايات',
    landmarks: 'المعالم',
    memory: 'ذاكرة التطوع',
    search: 'ابحث عن ولاية...',
    all: 'كل المناطق',
    east: 'الشرق',
    west: 'الغرب',
    center: 'الوسط',
    south: 'الجنوب',
    daily: 'ولاية اليوم',
    explore: 'اكتشف الولاية',
    selected: 'اكتشف تفاصيل الولاية',
    region: 'المنطقة',
    cities: 'المدن والمناطق',
    heritage: 'المعالم والتراث',
    noDetails: 'سيتم إثراء هذه الصفحة بالمعلومات التاريخية والجغرافية والمدن والمعالم والصور الموثقة الخاصة بهذه الولاية.',
    noCities: 'لا توجد معلومات إضافية موثقة حالياً.',
    noAlbums: 'لا توجد ألبومات عامة معتمدة متاحة لهذه الولاية حالياً.',
    noMedia: 'لا توجد وسائط متاحة في هذا الألبوم.',
    loading: 'جارٍ تحميل ذاكرة التطوع...',
    error: 'تعذر تحميل ذاكرة التطوع حالياً.',
    activity: 'نشاط موثق',
    album: 'ألبوم تطوعي',
    date: 'التاريخ',
    location: 'الموقع',
    footer: 'الجزائر تجمعنا... والتطوع يوحدنا',
    back: 'العودة إلى الولايات',
    count: 'ولاية',
    verified: 'ألبوم معتمد',
    allWilayas: 'كل الولايات'
  },
  fr: {
    eyebrow: 'Découvrez l’Algérie',
    title: 'Algérie... terre d’histoire et de beauté',
    subtitle: 'Un voyage à travers les wilayas, les villes, les monuments et la mémoire bénévole.',
    wilayas: 'Wilayas',
    landmarks: 'Monuments',
    memory: 'Mémoire du bénévolat',
    search: 'Rechercher une wilaya...',
    all: 'Toutes les régions',
    east: 'Est',
    west: 'Ouest',
    center: 'Centre',
    south: 'Sud',
    daily: 'Wilaya du jour',
    explore: 'Découvrir',
    selected: 'Découvrir la wilaya',
    region: 'Région',
    cities: 'Villes et localités',
    heritage: 'Monuments et patrimoine',
    noDetails: 'Cette page sera enrichie avec des informations historiques, géographiques, des villes, des monuments et des photos documentées.',
    noCities: 'Aucune information supplémentaire vérifiée pour le moment.',
    noAlbums: 'Aucun album public approuvé disponible pour cette wilaya.',
    noMedia: 'Aucun média disponible dans cet album.',
    loading: 'Chargement de la mémoire bénévole...',
    error: 'Impossible de charger la mémoire bénévole.',
    activity: 'Activité documentée',
    album: 'Album bénévole',
    date: 'Date',
    location: 'Lieu',
    footer: 'L’Algérie nous rassemble... le bénévolat nous unit',
    back: 'Retour aux wilayas',
    count: 'wilayas',
    verified: 'Album approuvé',
    allWilayas: 'Toutes les wilayas'
  }
}

function getRegion(wilaya) {
  for (const [region, names] of Object.entries(regions)) {
    if (names.includes(wilaya)) return region
  }
  return 'الجنوب'
}

function getDayIndex() {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 0)
  const day = Math.floor((now - start) / 86400000)
  return day % wilayas.length
}

function getWilayaNumber(wilaya) {
  const number = wilayas.indexOf(wilaya) + 1
  return String(number).padStart(2, '0')
}
export default function DiscoverAlgeria({ ar = true }) {
  const t = ar ? labels.ar : labels.fr

  const [selectedWilaya, setSelectedWilaya] = useState('أولاد جلال')
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('wilayas')
  const [activeRegion, setActiveRegion] = useState('all')
  const [showDetails, setShowDetails] = useState(false)
  const [albums, setAlbums] = useState([])
  const [memoryLoading, setMemoryLoading] = useState(true)
  const [memoryError, setMemoryError] = useState(false)

  const dailyWilaya = useMemo(() => wilayas[getDayIndex()], [])

  const filteredWilayas = useMemo(() => {
    const query = search.trim()
    return wilayas.filter(wilaya => {
      const matchesSearch = !query || wilaya.includes(query)
      const matchesRegion = activeRegion === 'all' ||
        regions[activeRegion]?.includes(wilaya)
      return matchesSearch && matchesRegion
    })
  }, [search, activeRegion])

  const selectedCities = cityDetails[selectedWilaya] || []
  const selectedLandmarks = algeriaLandmarks[selectedWilaya] || []

  const selectedAlbums = useMemo(
    () => albums.filter(album => album.wilaya === selectedWilaya),
    [albums, selectedWilaya]
  )

  useEffect(() => {
    let cancelled = false

    async function loadMemory() {
      setMemoryLoading(true)
      setMemoryError(false)

      try {
        const { data: albumRows, error: albumError } = await supabase
          .from('memory_albums')
          .select('id, title, description, wilaya, activity_date, activity_id, visibility, moderation_status, created_at')
          .eq('visibility', 'public')
          .eq('moderation_status', 'approved')
          .order('created_at', { ascending: false })
          .limit(100)

        if (albumError) throw albumError

        const approvedAlbums = albumRows || []
        const ids = approvedAlbums.map(album => album.id)

        let mediaRows = []

        if (ids.length) {
          const { data, error } = await supabase
            .from('memory_media')
            .select('id, album_id, file_path, media_type, caption, created_at')
            .in('album_id', ids)
            .order('created_at', { ascending: true })

          if (error) throw error
          mediaRows = data || []
        }

        const mediaWithUrls = await Promise.all(
          mediaRows.map(async item => {
            const { data, error } = await supabase.storage
              .from('memory-media')
              .createSignedUrl(item.file_path, 3600)

            if (error) {
              console.warn('Memory media URL error:', error.message)
            }

            return { ...item, signedUrl: data?.signedUrl || '' }
          })
        )

        const result = approvedAlbums.map(album => ({
          ...album,
          media: mediaWithUrls.filter(item => item.album_id === album.id)
        }))

        if (!cancelled) setAlbums(result)
      } catch (error) {
        console.error('Discover Algeria memory error:', error)
        if (!cancelled) setMemoryError(true)
      } finally {
        if (!cancelled) setMemoryLoading(false)
      }
    }

    loadMemory()

    return () => {
      cancelled = true
    }
  }, [])

  function selectWilaya(wilaya) {
    setSelectedWilaya(wilaya)
    setShowDetails(true)
  }

  return (
    <section className="discover-dz discover-premium" dir={ar ? 'rtl' : 'ltr'}>
      <header className="discover-hero">
        <div className="discover-hero-pattern" aria-hidden="true">✦ ❖ ✦ ❖ ✦</div>
        <span className="discover-eyebrow">{t.eyebrow}</span>
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
        <div className="discover-hero-stats">
          <span>🇩🇿</span>
          <strong>{wilayas.length}</strong>
          <small>{t.count}</small>
        </div>
      </header>

      <nav className="discover-tabs" aria-label={t.eyebrow}>
        <button
          type="button"
          className={activeTab === 'wilayas' ? 'active' : ''}
          onClick={() => setActiveTab('wilayas')}
        >
          🗺️ {t.wilayas}
        </button>
        <button
          type="button"
          className={activeTab === 'landmarks' ? 'active' : ''}
          onClick={() => setActiveTab('landmarks')}
        >
          🏛️ {t.landmarks}
        </button>
        <button
          type="button"
          className={activeTab === 'memory' ? 'active' : ''}
          onClick={() => setActiveTab('memory')}
        >
          📸 {t.memory}
        </button>
      </nav>

      {activeTab === 'wilayas' && (
        <>
          {!showDetails && (
            <>
              <button
                type="button"
                className="discover-daily discover-daily-premium"
                onClick={() => selectWilaya(dailyWilaya)}
              >
                <span>
                  <small className="discover-label">{t.daily}</small>
                  <strong>{dailyWilaya}</strong>
                  <small>{t.explore} ←</small>
                </span>
                <span className="discover-star">✦</span>
              </button>

              <div className="discover-toolbar">
                <div className="discover-search">
                  <input
                    type="search"
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder={t.search}
                    aria-label={t.search}
                  />
                </div>
                <div className="discover-region-filters">
                  {[
                    ['all', t.all],
                    ['الشرق', t.east],
                    ['الغرب', t.west],
                    ['الوسط', t.center],
                    ['الجنوب', t.south]
                  ].map(([key, label]) => (
                    <button
                      type="button"
                      key={key}
                      className={activeRegion === key ? 'active' : ''}
                      onClick={() => setActiveRegion(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="discover-results-heading">
                <h2>{t.allWilayas}</h2>
                <span>{filteredWilayas.length} / {wilayas.length}</span>
              </div>

              <div className="discover-wilayas discover-wilayas-premium">
                {filteredWilayas.map(wilaya => (
                  <button
                    type="button"
                    key={wilaya}
                    className="discover-wilaya discover-wilaya-premium"
                    onClick={() => selectWilaya(wilaya)}
                    aria-label={`${wilaya} - ${t.explore}`}
                  >
                    <span className="wilaya-card-art" aria-hidden="true">
  {getWilayaImage(wilaya)?.src || getWilayaImage(wilaya)?.imageUrl ? (
    <img
      className="wilaya-card-photo"
      src={getWilayaImage(wilaya).src || getWilayaImage(wilaya).imageUrl}
      alt={officialTourismImages[wilaya]?.subject || wilaya}
      title={officialTourismImages[wilaya] ? `الصورة: ${officialTourismImages[wilaya].subject} — المصدر: وزارة السياحة الجزائرية` : wilaya}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  ) : null}
                      <span className="wilaya-card-rosette">✥</span>
                      <span className="wilaya-card-art-caption">الجزائر</span>
                      <span className="wilaya-card-art-star">✦</span>
                    </span>

                    <span className="wilaya-card-number-row">
                      <span className="wilaya-number">{getWilayaNumber(wilaya)}</span>
                      <span className="wilaya-card-region-mark">✧</span>
                    </span>

                    <strong>{wilaya}</strong>
                    <small>{getRegion(wilaya)}</small>

                    <span className="wilaya-card-arrow">↗</span>
                  </button>
                ))}
              </div>

              {filteredWilayas.length === 0 && (
                <p className="discover-empty">{t.noCities}</p>
              )}
            </>
          )}

          {showDetails && (
            <section className="discover-detail-panel">
              <button
                type="button"
                className="discover-back-button"
                onClick={() => setShowDetails(false)}
              >
                ← {t.back}
              </button>

              <div className="discover-detail-hero">
  {(getWilayaImage(selectedWilaya)?.src || getWilayaImage(selectedWilaya)?.imageUrl) && (
    <img
      className="discover-detail-photo"
      src={getWilayaImage(selectedWilaya).src || getWilayaImage(selectedWilaya).imageUrl}
      alt={officialTourismImages[selectedWilaya]?.subject || selectedWilaya}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  )}
                <span>{getWilayaNumber(selectedWilaya)}</span>
                <div>
                  <small>{t.selected}</small>
                  <h2>{selectedWilaya}</h2>
                  <p>{t.region}: {getRegion(selectedWilaya)}</p>
                </div>
                <span className="discover-detail-ornament">❖</span>
              </div>
              {officialTourismImages[selectedWilaya] && (
                <p className="discover-image-credit" style={{ margin: '8px 0 18px', fontSize: 12, opacity: 0.85 }}>
                  مصدر الصورة: <a href={officialTourismImages[selectedWilaya].sourceUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
                    {officialTourismImages[selectedWilaya].sourceName} — {officialTourismImages[selectedWilaya].subject}
                  </a>
                  <span> · إعادة الاستخدام تتطلب إذناً من صاحب الحقوق.</span>
                </p>
              )}

              <div className="discover-detail-grid">
                <article className="discover-info-card">
                  <span>📍</span>
                  <div>
                    <h3>{t.cities}</h3>
                    {selectedCities.length ? selectedCities.map(city => (
                      <div key={city.name}>
                        <strong>{city.name}</strong>
                        <p>{city.description}</p>
                      </div>
                    )) : <p>{t.noDetails}</p>}
                  </div>
                </article>

                <article className="discover-info-card discover-heritage-summary">
                  <span>🏛️</span>
                  <div>
                    <h3>{t.heritage}</h3>
                    {selectedLandmarks.length ? (
                      <p>{selectedLandmarks.length} معلم/موقع موثق مبدئياً في قاعدة البيانات.</p>
                    ) : (
                      <p>لم نضف معالم لهذه الولاية بعد؛ لن نعرض نتائج بحث أو صوراً غير متحققة على أنها معالم مؤكدة.</p>
                    )}
                  </div>
                </article>
              </div>

              <section className="discover-landmark-section">
                <div className="discover-results-heading">
                  <h3>🏛️ المعالم التاريخية والأثرية</h3>
                  <span>{selectedLandmarks.length}</span>
                </div>
                {selectedLandmarks.length ? (
                  <div className="discover-landmarks discover-landmarks-premium">
                    {selectedLandmarks.map(place => (
                      <article className="discover-landmark discover-landmark-source-card" key={place.id}>
                        <a href={place.sourceUrl} target="_blank" rel="noreferrer" aria-label={`مصدر صورة ${place.name}`}>
                          <img src={place.imageUrl} alt={place.name} loading="lazy" />
                        </a>
                        <div>
                          <h3>{place.name}</h3>
                          <p>📍 {place.municipality}، ولاية {place.wilaya}</p>
                          <small>{place.category}</small>
                          <p>{place.description}</p>
                          <div className="discover-landmark-credit">
                            <small>المصور: {place.photographer}</small>
                            <small>الرخصة: {place.license}</small>
                            <a href={place.sourceUrl} target="_blank" rel="noreferrer">صفحة الصورة وحقوق الاستخدام ↗</a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="discover-empty">لا توجد معالم وصور موثقة مضافة لهذه الولاية في هذه الدفعة. ستتم إضافتها بعد التحقق من المصدر.</p>
                )}
              </section>

              <div className="discover-memory-section">
                <div className="discover-results-heading">
                  <h3>📸 {t.memory}</h3>
                  <span>{selectedAlbums.length}</span>
                </div>

                {memoryLoading ? (
                  <p className="discover-empty">{t.loading}</p>
                ) : memoryError ? (
                  <p className="discover-empty">{t.error}</p>
                ) : selectedAlbums.length ? (
                  <div className="discover-memory-grid">
                    {selectedAlbums.map(album => (
                      <article className="discover-memory-card" key={album.id}>
                        <div className="discover-memory-media">
                          {album.media?.find(item => item.signedUrl && item.media_type !== 'video') ? (
                            <img
                              src={album.media.find(item => item.signedUrl && item.media_type !== 'video').signedUrl}
                              alt={album.title}
                              loading="lazy"
                            />
                          ) : album.media?.find(item => item.signedUrl && item.media_type === 'video') ? (
                            <video
                              src={album.media.find(item => item.signedUrl && item.media_type === 'video').signedUrl}
                              controls
                              preload="metadata"
                            />
                          ) : <span>📷</span>}
                        </div>
                        <div className="discover-memory-content">
                          <span className="discover-approved-badge">✓ {t.verified}</span>
                          <h4>{album.title}</h4>
                          {album.description && <p>{album.description}</p>}
                          <small>{t.date}: {album.activity_date || '—'}</small>
                          {album.activity_id && <small>✓ {t.activity}</small>}
                          {!album.media?.length && <small>{t.noMedia}</small>}
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="discover-empty">{t.noAlbums}</p>
                )}
              </div>
            </section>
          )}
        </>
      )}

      {activeTab === 'landmarks' && (
        <section className="discover-landmark-section discover-all-landmarks">
          <div className="discover-results-heading">
            <h2>🏛️ المعالم التاريخية والأثرية المضافة</h2>
            <span>{landmarks.length}</span>
          </div>
          {landmarks.length ? (
            <div className="discover-landmarks discover-landmarks-premium">
              {landmarks.map(place => (
                <article className="discover-landmark discover-landmark-source-card" key={place.id}>
                  <a href={place.sourceUrl} target="_blank" rel="noreferrer" aria-label={`مصدر صورة ${place.name}`}>
                    <img src={place.imageUrl} alt={place.name} loading="lazy" />
                  </a>
                  <div>
                    <h3>{place.name}</h3>
                    <p>📍 {place.municipality}، ولاية {place.wilaya}</p>
                    <small>{place.category}</small>
                    <p>{place.description}</p>
                    <div className="discover-landmark-credit">
                      <small>المصور: {place.photographer}</small>
                      <small>الرخصة: {place.license}</small>
                      <a href={place.sourceUrl} target="_blank" rel="noreferrer">صفحة الصورة وحقوق الاستخدام ↗</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="discover-empty">لم تتم إضافة معالم موثقة بعد.</p>}
          <div className="discover-results-heading" style={{ marginTop: 24 }}>
            <h2>معالم بارزة أخرى</h2>
            <span>{featuredLandmarks.length}</span>
          </div>
          <div className="discover-landmarks discover-landmarks-premium">
            {featuredLandmarks.map(place => (
              <article className="discover-landmark discover-landmark-source-card" key={place.id}>
                <img src={place.image} alt={place.name} loading="lazy" />
                <div><h3>{place.name}</h3><p>📍 {place.location}</p></div>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'memory' && (
        <section className="discover-memory-section discover-memory-main">
          <div className="discover-results-heading">
            <h2>📸 {t.memory}</h2>
            <span>{albums.length}</span>
          </div>

          {memoryLoading ? (
            <p className="discover-empty">{t.loading}</p>
          ) : memoryError ? (
            <p className="discover-empty">{t.error}</p>
          ) : albums.length ? (
            <div className="discover-memory-grid">
              {albums.map(album => (
                <article className="discover-memory-card" key={album.id}>
                  <div className="discover-memory-media">
                    {album.media?.find(item => item.signedUrl && item.media_type !== 'video') ? (
                      <img
                        src={album.media.find(item => item.signedUrl && item.media_type !== 'video').signedUrl}
                        alt={album.title}
                        loading="lazy"
                      />
                    ) : <span>📷</span>}
                  </div>
                  <div className="discover-memory-content">
                    <span className="discover-approved-badge">✓ {t.verified}</span>
                    <h4>{album.title}</h4>
                    {album.description && <p>{album.description}</p>}
                    <small>📍 {album.wilaya || '—'}</small>
                    <small>{t.date}: {album.activity_date || '—'}</small>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="discover-empty">{t.noAlbums}</p>
          )}
        </section>
      )}

      <footer className="discover-footer">
        <span>✦</span>
        {t.footer}
        <span>✦</span>
      </footer>
    </section>
  )
}