import { useEffect, useMemo, useState } from 'react'
import './DiscoverAlgeria.css'
import { supabase } from './supabase'
import wilayaImages from './wilayaImages.json'
import algeriaLandmarks from './algeriaLandmarks.json'
import wilayaDetails from './wilayaDetails.json'
import WilayaMap from './WilayaMap'

const wilayas = [
  'أدرار', 'الشلف', 'الأغواط', 'أم البواقي', 'باتنة', 'بجاية',
  'بسكرة', 'بشار', 'البليدة', 'البويرة', 'تمنراست', 'تبسة',
  'تلمسان', 'تيارت', 'تيزي وزو', 'الجزائر', 'الجلفة', 'جيجل',
  'سطيف', 'سعيدة', 'سكيكدة', 'سيدي بلعباس', 'عنابة', 'قالمة',
  'قسنطينة', 'المدية', 'مستغانم', 'المسيلة', 'معسكر', 'ورقلة',
  'وهران', 'البيض', 'إليزي', 'برج بوعريريج', 'بومرداس', 'الطارف',
  'تندوف', 'تيسمسيلت', 'الوادي', 'خنشلة', 'سوق أهراس', 'تيبازة',
  'ميلة', 'عين الدفلى', 'النعامة', 'عين تموشنت', 'غرداية', 'غليزان',
  'تيميمون', 'برج باجي مختار', 'أولاد جلال', 'بني عباس',
  'عين صالح', 'عين قزام', 'تقرت', 'جانت', 'المغير', 'المنيعة',
  'أفلو', 'بريكة', 'القنطرة', 'بئر العاتر', 'العريشة',
  'قصر الشلالة', 'عين وسارة', 'مسعد', 'قصر البخاري',
  'بوسعادة', 'الأبيض سيدي الشيخ'
]

const regions = {
  'الشرق': [
    'أم البواقي', 'باتنة', 'بجاية', 'تبسة', 'جيجل', 'سطيف',
    'سكيكدة', 'عنابة', 'قالمة', 'قسنطينة', 'الطارف', 'خنشلة',
    'سوق أهراس', 'ميلة', 'برج بوعريريج', 'بريكة', 'القنطرة',
    'بئر العاتر'
  ],
  'الغرب': [
    'الشلف', 'تلمسان', 'تيارت', 'سعيدة', 'سيدي بلعباس',
    'مستغانم', 'معسكر', 'وهران', 'تيسمسيلت', 'عين الدفلى',
    'النعامة', 'عين تموشنت', 'غليزان', 'الأبيض سيدي الشيخ',
    'قصر الشلالة', 'العريشة'
  ],
  'الوسط': [
    'البليدة', 'البويرة', 'الجزائر', 'الجلفة', 'تيزي وزو',
    'المدية', 'المسيلة', 'بومرداس', 'تيبازة', 'أولاد جلال',
    'أفلو', 'مسعد', 'عين وسارة', 'بوسعادة', 'قصر البخاري'
  ],
  'الجنوب': [
    'أدرار', 'الأغواط', 'بسكرة', 'بشار', 'تمنراست', 'ورقلة',
    'البيض', 'إليزي', 'تندوف', 'الوادي', 'غرداية', 'تيميمون',
    'برج باجي مختار', 'بني عباس', 'عين صالح', 'عين قزام',
    'تقرت', 'جانت', 'المغير', 'المنيعة'
  ]
}

const regionInfo = {
  'الشرق': { icon: '🌄', color: 'east' },
  'الغرب': { icon: '🌅', color: 'west' },
  'الوسط': { icon: '🏙️', color: 'center' },
  'الجنوب': { icon: '🏜️', color: 'south' }
}

const landmarks = Object.values(algeriaLandmarks).flat()

const featuredLandmarks = [
  {
    id: 'featured-great-mosque',
    name: 'جامع الجزائر الأعظم',
    location: 'الجزائر العاصمة',
    image: 'https://mosqpedia.org/wp-content/uploads/2024/08/YqArNU8bQlQCEkxdzmMZ67sulKKJOd0kK51SjP8h.jpeg'
  },
  {
    id: 'featured-maqam',
    name: 'مقام الشهيد',
    location: 'الجزائر العاصمة',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Maqam_Echahid.jpg/960px-Maqam_Echahid.jpg'
  },
  {
    id: 'featured-bridges',
    name: 'جسور قسنطينة',
    location: 'قسنطينة',
    image: 'https://images.squarespace-cdn.com/content/v1/620b705876b230130e2b3710/87555739-3b6a-4b64-9e96-3aaea4a2099c/shutterstock_84067111.jpg?format=1500w'
  }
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
    allWilayas: 'كل الولايات',
    mapTitle: 'خريطة ولايات الجزائر',
    mapSubtitle: 'اختر الولاية مباشرة من الخريطة لاستكشاف معلوماتها.',
    chooseRegion: 'استكشف حسب المنطقة',
    regionDescription: 'اختر منطقة لعرض الولايات التابعة لها.',
    allRegions: 'عرض جميع الولايات',
    history: 'لمحة تاريخية',
    geography: 'الموقع والطبيعة',
    localHeritage: 'التراث المحلي',
    sourceStatus: 'حالة التوثيق',
    needsDocumentation: 'تحتاج إلى استكمال التوثيق',
    initialReview: 'معلومات أولية تحتاج إلى مراجعة نهائية',
    officialCode: 'رمز الولاية'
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
    noDetails: 'Cette page sera enrichie avec des informations historiques et géographiques documentées.',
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
    allWilayas: 'Toutes les wilayas',
    mapTitle: 'Carte des wilayas d’Algérie',
    mapSubtitle: 'Choisissez une wilaya directement sur la carte.',
    chooseRegion: 'Explorer par région',
    regionDescription: 'Choisissez une région pour afficher ses wilayas.',
    allRegions: 'Afficher toutes les wilayas',
    history: 'Aperçu historique',
    geography: 'Situation et nature',
    localHeritage: 'Patrimoine local',
    sourceStatus: 'État de documentation',
    needsDocumentation: 'Documentation à compléter',
    initialReview: 'Informations initiales à vérifier',
    officialCode: 'Code de la wilaya'
  }
}

function getRegion(wilaya) {
  for (const [region, names] of Object.entries(regions)) {
    if (names.includes(wilaya)) return region
  }
  return ''
}

function getDayIndex() {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 0)
  const day = Math.floor((now - start) / 86400000)
  return day % wilayas.length
}

function getWilayaNumber(wilaya) {
  const code = wilayaDetails[wilaya]?.wilayaCode
  if (code) return String(code).padStart(2, '0')
  const number = wilayas.indexOf(wilaya) + 1
  return number > 0 ? String(number).padStart(2, '0') : '--'
}

function getRegionLabel(region, t) {
  const labelsByRegion = {
    'الشرق': t.east,
    'الغرب': t.west,
    'الوسط': t.center,
    'الجنوب': t.south
  }
  return labelsByRegion[region] || region
}

function InfoText({ value }) {
  if (!value) return null
  return <p>{value}</p>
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
      const matchesRegion =
        activeRegion === 'all' || regions[activeRegion]?.includes(wilaya)

      return matchesSearch && matchesRegion
    })
  }, [search, activeRegion])

  const selectedDetails = wilayaDetails[selectedWilaya] || {}
  const selectedCities = [
    ...(selectedDetails.cities || []),
    ...(cityDetails[selectedWilaya] || []).filter(
      oldCity => !(selectedDetails.cities || []).some(
        city => city.name === oldCity.name
      )
    )
  ]
  const selectedLandmarks = algeriaLandmarks[selectedWilaya] || []
  const profileLandmarks = selectedDetails.landmarks || []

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
    if (!wilayas.includes(wilaya)) {
      const normalized = wilayas.find(
        item => item.replace(/\s+/g, ' ').trim() === String(wilaya).replace(/\s+/g, ' ').trim()
      )
      if (!normalized) return
      wilaya = normalized
    }

    setSelectedWilaya(wilaya)
    setShowDetails(true)
  }

  function selectRegion(region) {
    setActiveRegion(region)
    setSearch('')
    setShowDetails(false)
  }

  const hasProfileContent = Boolean(
    selectedDetails.overview ||
    selectedDetails.history ||
    selectedDetails.geography?.location ||
    selectedDetails.geography?.terrain ||
    selectedDetails.geography?.climate ||
    selectedDetails.heritage?.description ||
    selectedDetails.heritage?.localCulture
  )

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

              <section className="discover-map-section">
                <div className="discover-results-heading">
                  <div>
                    <h2>{t.mapTitle}</h2>
                    <p>{t.mapSubtitle}</p>
                  </div>
                  <span>🇩🇿 69</span>
                </div>

                <WilayaMap
                  onSelectWilaya={selectWilaya}
                  selectedWilaya={selectedWilaya}
                  ar={ar}
                />
              </section>

              <section className="discover-region-section">
                <div className="discover-results-heading">
                  <div>
                    <h2>{t.chooseRegion}</h2>
                    <p>{t.regionDescription}</p>
                  </div>
                  <span>{wilayas.length} {t.count}</span>
                </div>

                <div className="discover-region-cards">
                  {Object.entries(regions).map(([region, names]) => (
                    <button
                      type="button"
                      key={region}
                      className={`discover-region-card discover-region-${regionInfo[region].color} ${activeRegion === region ? 'active' : ''}`}
                      onClick={() => selectRegion(region)}
                      aria-pressed={activeRegion === region}
                    >
                      <span className="discover-region-icon">
                        {regionInfo[region].icon}
                      </span>
                      <span className="discover-region-card-text">
                        <strong>{getRegionLabel(region, t)}</strong>
                        <small>{names.length} {t.count}</small>
                      </span>
                      <span className="discover-region-arrow">↗</span>
                    </button>
                  ))}
                </div>

                <div className="discover-region-all">
                  <button
                    type="button"
                    className={activeRegion === 'all' ? 'active' : ''}
                    onClick={() => selectRegion('all')}
                  >
                    {t.allRegions}
                  </button>
                </div>
              </section>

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
                      onClick={() => selectRegion(key)}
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
                      {wilayaImages[wilaya]?.src && (
                        <img
                          className="wilaya-card-photo"
                          src={wilayaImages[wilaya].src}
                          alt=""
                          loading="lazy"
                        />
                      )}
                      <span className="wilaya-card-rosette">✥</span>
                      <span className="wilaya-card-art-caption">الجزائر</span>
                      <span className="wilaya-card-art-star">✦</span>
                    </span>

                    <span className="wilaya-card-number-row">
                      <span className="wilaya-number">{getWilayaNumber(wilaya)}</span>
                      <span className="wilaya-card-region-mark">✧</span>
                    </span>

                    <strong>{wilaya}</strong>
                    <small>{getRegionLabel(getRegion(wilaya), t)}</small>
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
                {wilayaImages[selectedWilaya]?.src && (
                  <img
                    className="discover-detail-photo"
                    src={wilayaImages[selectedWilaya].src}
                    alt=""
                    loading="lazy"
                  />
                )}
                <span>{getWilayaNumber(selectedWilaya)}</span>
                <div>
                  <small>{t.selected}</small>
                  <h2>{selectedWilaya}</h2>
                  {selectedDetails.nameFr && <p>{selectedDetails.nameFr}</p>}
                  <p>{t.region}: {getRegionLabel(getRegion(selectedWilaya), t)}</p>
                  {selectedDetails.wilayaCode && (
                    <p>{t.officialCode}: {selectedDetails.wilayaCode}</p>
                  )}
                </div>
                <span className="discover-detail-ornament">❖</span>
              </div>

              {hasProfileContent && (
                <section className="discover-wilaya-profile">
                  {selectedDetails.overview && (
                    <article className="discover-info-card">
                      <span>🇩🇿</span>
                      <div>
                        <h3>{selectedDetails.name || selectedWilaya}</h3>
                        <p>{selectedDetails.overview}</p>
                      </div>
                    </article>
                  )}

                  {(selectedDetails.history || selectedDetails.geography?.location ||
                    selectedDetails.geography?.terrain || selectedDetails.geography?.climate) && (
                    <div className="discover-detail-grid">
                      {selectedDetails.history && (
                        <article className="discover-info-card">
                          <span>📜</span>
                          <div>
                            <h3>{t.history}</h3>
                            <p>{selectedDetails.history}</p>
                          </div>
                        </article>
                      )}

                      {(selectedDetails.geography?.location ||
                        selectedDetails.geography?.terrain ||
                        selectedDetails.geography?.climate) && (
                        <article className="discover-info-card">
                          <span>🌍</span>
                          <div>
                            <h3>{t.geography}</h3>
                            {selectedDetails.geography.location && (
                              <p><strong>الموقع: </strong>{selectedDetails.geography.location}</p>
                            )}
                            {selectedDetails.geography.terrain && (
                              <p><strong>التضاريس: </strong>{selectedDetails.geography.terrain}</p>
                            )}
                            {selectedDetails.geography.climate && (
                              <p><strong>المناخ: </strong>{selectedDetails.geography.climate}</p>
                            )}
                          </div>
                        </article>
                      )}
                    </div>
                  )}

                  {(selectedDetails.heritage?.description || selectedDetails.heritage?.localCulture ||
                    selectedDetails.heritage?.traditions?.length || selectedDetails.heritage?.crafts?.length) && (
                    <article className="discover-info-card">
                      <span>🧵</span>
                      <div>
                        <h3>{t.localHeritage}</h3>
                        {selectedDetails.heritage.description && <p>{selectedDetails.heritage.description}</p>}
                        {selectedDetails.heritage.localCulture && <p>{selectedDetails.heritage.localCulture}</p>}
                        {selectedDetails.heritage.traditions?.length > 0 && (
                          <p><strong>العادات والتقاليد: </strong>{selectedDetails.heritage.traditions.join('، ')}</p>
                        )}
                        {selectedDetails.heritage.crafts?.length > 0 && (
                          <p><strong>الحرف المحلية: </strong>{selectedDetails.heritage.crafts.join('، ')}</p>
                        )}
                      </div>
                    </article>
                  )}

                  {selectedDetails.verificationNote && (
                    <p className="discover-verification-note">
                      ℹ️ {selectedDetails.verificationNote}
                    </p>
                  )}

                  {selectedDetails.sources?.length > 0 && (
                    <article className="discover-info-card discover-source-list">
                      <span>🔎</span>
                      <div>
                        <h3>مصادر ومراجع</h3>
                        {selectedDetails.sources.map((source, index) => (
                          <p key={`${source.url}-${index}`}>
                            <a href={source.url} target="_blank" rel="noreferrer">
                              {source.title || source.url} ↗
                            </a>
                          </p>
                        ))}
                      </div>
                    </article>
                  )}
                </section>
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
                    )) : <p>{t.noCities}</p>}
                  </div>
                </article>

                <article className="discover-info-card discover-heritage-summary">
                  <span>🏛️</span>
                  <div>
                    <h3>{t.heritage}</h3>
                    {(selectedLandmarks.length + profileLandmarks.length) ? (
                      <p>{selectedLandmarks.length + profileLandmarks.length} عنصر/معلم مدرج في قاعدة البيانات. تخضع البيانات للمراجعة بحسب المصدر.</p>
                    ) : (
                      <p>لم نضف معالم لهذه الولاية بعد؛ لن نعرض نتائج بحث أو صوراً غير متحققة على أنها معالم مؤكدة.</p>
                    )}
                  </div>
                </article>
              </div>

              {profileLandmarks.length > 0 && (
                <section className="discover-landmark-section">
                  <div className="discover-results-heading">
                    <h3>🏛️ معالم واردة في بطاقة الولاية</h3>
                    <span>{profileLandmarks.length}</span>
                  </div>
                  <div className="discover-landmarks discover-landmarks-premium">
                    {profileLandmarks.map((place, index) => (
                      <article className="discover-landmark" key={`${place.name}-${index}`}>
                        <div>
                          <h3>{place.name}</h3>
                          <small>{place.type}</small>
                          <p>{place.description}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              <section className="discover-landmark-section">
                <div className="discover-results-heading">
                  <h3>🏛️ المعالم التاريخية والأثرية المضافة</h3>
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
                  <p className="discover-empty">لا توجد معالم وصور مضافة لهذه الولاية في قاعدة المعالم الحالية.</p>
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
                <div>
                  <h3>{place.name}</h3>
                  <p>📍 {place.location}</p>
                </div>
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
