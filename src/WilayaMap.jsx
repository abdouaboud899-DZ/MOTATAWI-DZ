import { useEffect, useMemo, useRef, useState } from 'react'
import './WilayaMap.css'

const aliases = {
  'تامنغست': 'تمنراست',
  'تسمسيلت': 'تيسمسيلت',
  'إن صالح': 'عين صالح',
  'إن قزام': 'عين قزام',
  'ولاية قصر البخاري': 'قصر البخاري',
  'آفلو': 'أفلو',
  'افلو': 'أفلو',
  'عين الصالح': 'عين صالح',
  'عين قزام': 'عين قزام',
  'تمنراست': 'تمنراست',
  'ولاية أولاد جلال': 'أولاد جلال',
  'ولاية بني عباس': 'بني عباس',
  'ولاية عين صالح': 'عين صالح',
  'ولاية عين قزام': 'عين قزام',
  'ولاية تيميمون': 'تيميمون',
  'ولاية تقرت': 'تقرت',
  'ولاية جانت': 'جانت',
  'ولاية المغير': 'المغير',
  'ولاية المنيعة': 'المنيعة'
}

function normalizeName(value) {
  return String(value || '')
    .trim()
    .replace(/^ولاية\s+/u, '')
    .replace(/[ًٌٍَُِّْـ]/gu, '')
    .replace(/[أإآ]/gu, 'ا')
    .replace(/ى/gu, 'ي')
    .replace(/\s+/gu, ' ')
}

function getWilayaName(properties) {
  const originalName = properties?.name_ar || properties?.name || ''
  const alias = aliases[originalName]

  if (alias) return alias

  const normalized = normalizeName(originalName)

  const knownNames = [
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

  return knownNames.find(name => normalizeName(name) === normalized) || originalName
}

function getCoordinates(geometry) {
  const points = []

  function collect(ring) {
    for (const point of ring) {
      points.push(point)
    }
  }

  if (geometry.type === 'Polygon') {
    geometry.coordinates.forEach(collect)
  } else if (geometry.type === 'MultiPolygon') {
    geometry.coordinates.forEach(polygon => polygon.forEach(collect))
  }

  return points
}

function getPolygonCenter(ring, project) {
  if (!ring || ring.length < 3) {
    return { x: 0, y: 0 }
  }

  let area = 0
  let centerX = 0
  let centerY = 0

  for (let i = 0; i < ring.length - 1; i++) {
    const p1 = project(ring[i])
    const p2 = project(ring[i + 1])

    const cross = p1.x * p2.y - p2.x * p1.y

    area += cross
    centerX += (p1.x + p2.x) * cross
    centerY += (p1.y + p2.y) * cross
  }

  area *= 0.5

  if (Math.abs(area) < 0.000001) {
    const points = ring.map(project)

    return {
      x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
      y: points.reduce((sum, p) => sum + p.y, 0) / points.length
    }
  }

  return {
    x: centerX / (6 * area),
    y: centerY / (6 * area)
  }
}

function getLargestOuterRing(feature) {
  const geometry = feature.geometry

  const polygons = geometry.type === 'Polygon'
    ? [geometry.coordinates]
    : geometry.coordinates

  let largestRing = null
  let largestSize = 0

  polygons.forEach(polygon => {
    const outerRing = polygon[0]

    if (outerRing && outerRing.length > largestSize) {
      largestRing = outerRing
      largestSize = outerRing.length
    }
  })

  return largestRing
}

function WilayaMap({
  onSelectWilaya,
  selectedWilaya = null,
  ar = true
}) {
  const [features, setFeatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  const dragRef = useRef(null)
  const draggedRef = useRef(false)

  // تحميل حدود الولايات
  useEffect(() => {
    let cancelled = false

    async function loadMap() {
      try {
        setLoading(true)
        setError('')

        const response = await fetch('/data/algeria-wilayas-69.geojson')

        if (!response.ok) {
          throw new Error('تعذر تحميل ملف حدود الولايات')
        }

        const data = await response.json()

        if (!data.features || data.features.length !== 69) {
          throw new Error('ملف الخريطة لا يحتوي على 69 ولاية')
        }

        const validFeatures = data.features.filter(feature => {
          const geometry = feature.geometry

          return geometry &&
            (geometry.type === 'Polygon' || geometry.type === 'MultiPolygon') &&
            getCoordinates(geometry).length > 0
        })

        if (validFeatures.length !== 69) {
          throw new Error('توجد بيانات جغرافية ناقصة في ملف الخريطة')
        }

        if (!cancelled) {
          setFeatures(validFeatures)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'حدث خطأ أثناء تحميل الخريطة')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadMap()

    return () => {
      cancelled = true
    }
  }, [])

  // تجهيز بيانات الخريطة
  const mapData = useMemo(() => {
    if (!features.length) return null

    let minLon = Infinity
    let maxLon = -Infinity
    let minLat = Infinity
    let maxLat = -Infinity

    const prepared = features.map(feature => {
      const points = getCoordinates(feature.geometry)

      points.forEach(([lon, lat]) => {
        minLon = Math.min(minLon, lon)
        maxLon = Math.max(maxLon, lon)
        minLat = Math.min(minLat, lat)
        maxLat = Math.max(maxLat, lat)
      })

      return { feature }
    })

    const width = 700
    const height = 900
    const padding = 25

    const middleLat = (minLat + maxLat) / 2
    const cosLat = Math.cos(middleLat * Math.PI / 180)

    const project = ([lon, lat]) => ({
      x: (lon - minLon) * cosLat,
      y: maxLat - lat
    })

    const projectedWidth = (maxLon - minLon) * cosLat
    const projectedHeight = maxLat - minLat

    const scale = Math.min(
      (width - padding * 2) / projectedWidth,
      (height - padding * 2) / projectedHeight
    )

    const offsetX = (width - projectedWidth * scale) / 2
    const offsetY = (height - projectedHeight * scale) / 2

    const toSvg = point => ({
      x: point.x * scale + offsetX,
      y: point.y * scale + offsetY
    })

    const paths = prepared.map(({ feature }) => {
      const polygons = feature.geometry.type === 'Polygon'
        ? [feature.geometry.coordinates]
        : feature.geometry.coordinates

      const d = polygons.map(polygon =>
        polygon.map(ring =>
          ring.map((point, index) => {
            const p = toSvg(project(point))

            return `${index === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`
          }).join(' ') + ' Z'
        ).join(' ')
      ).join(' ')

      const props = feature.properties || {}
      const outerRing = getLargestOuterRing(feature)

      const center = outerRing
        ? toSvg(getPolygonCenter(outerRing, project))
        : { x: width / 2, y: height / 2 }

      const rawCode = String(
        props.wilaya_code || props.code || ''
      ).trim()

      const number = rawCode
        ? rawCode.padStart(2, '0')
        : ''

      return {
        d,
        name: getWilayaName(props),
        code: rawCode,
        number,
        center
      }
    })

    return { paths, width, height }
  }, [features])

  const normalizedSelected = normalizeName(selectedWilaya)

  // بدء السحب دون الاستحواذ على حدث النقر
  function handlePointerDown(event) {
    if (zoom <= 1 || event.button !== 0) return

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      moved: false
    }

    draggedRef.current = false
    setIsDragging(true)
  }

  // متابعة حركة المؤشر على مستوى النافذة
  useEffect(() => {
    function handlePointerMove(event) {
      const drag = dragRef.current

      if (!drag || drag.pointerId !== event.pointerId) return

      const deltaX = event.clientX - drag.startX
      const deltaY = event.clientY - drag.startY

      if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
        drag.moved = true
        draggedRef.current = true
      }

      if (drag.moved) {
        setPan({
          x: drag.startPanX + deltaX,
          y: drag.startPanY + deltaY
        })
      }
    }

    function handlePointerUp(event) {
      if (
        dragRef.current &&
        dragRef.current.pointerId === event.pointerId
      ) {
        dragRef.current = null
        setIsDragging(false)
      }
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [])

  // منع اختيار الولاية إذا كان المستخدم يسحب الخريطة
  function handleMapClickCapture(event) {
    if (draggedRef.current) {
      event.preventDefault()
      event.stopPropagation()
      draggedRef.current = false
    }
  }

  function resetMap() {
    setZoom(1)
    setPan({ x: 0, y: 0 })
    dragRef.current = null
    draggedRef.current = false
    setIsDragging(false)
  }

  if (loading) {
    return (
      <div className="wilaya-map-message">
        جارٍ تحميل خريطة الولايات الـ69...
      </div>
    )
  }

  if (error) {
    return (
      <div className="wilaya-map-message wilaya-map-error">
        <p>{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
        >
          إعادة المحاولة
        </button>
      </div>
    )
  }

  if (!mapData) {
    return (
      <div className="wilaya-map-message wilaya-map-error">
        تعذر تجهيز بيانات الخريطة.
      </div>
    )
  }

  return (
    <section className="wilaya-map-container" dir={ar ? 'rtl' : 'ltr'}>
      <header className="wilaya-map-header">
        <div>
          <h2>
            🧭 {ar ? 'خريطة الجزائر التفاعلية' : 'Carte interactive de l’Algérie'}
          </h2>

          <p>
            {ar
              ? 'اختر الولاية حسب رقمها أو موقعها لعرض معلوماتها ومعالمها.'
              : 'Sélectionnez une wilaya par son numéro ou sa position.'}
          </p>
        </div>

        <div className="wilaya-map-controls">
          <button
            type="button"
            onClick={() => setZoom(value => Math.min(value + 0.2, 2.5))}
            aria-label={ar ? 'تكبير' : 'Zoom avant'}
          >
            +
          </button>

          <button
            type="button"
            onClick={() => setZoom(value => Math.max(value - 0.2, 0.6))}
            aria-label={ar ? 'تصغير' : 'Zoom arrière'}
          >
            −
          </button>

          <button
            type="button"
            onClick={resetMap}
          >
            {ar ? 'إعادة ضبط' : 'Réinitialiser'}
          </button>
        </div>
      </header>

      <div className="wilaya-map-viewport">
        <svg
          viewBox={`0 0 ${mapData.width} ${mapData.height}`}
          role="img"
          aria-label={ar ? 'خريطة الولايات الجزائرية' : 'Carte des wilayas algériennes'}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            cursor: zoom > 1
              ? isDragging ? 'grabbing' : 'grab'
              : 'default',
            touchAction: 'none'
          }}
          onPointerDown={handlePointerDown}
          onClickCapture={handleMapClickCapture}
        >
          {/* حدود الولايات */}
          {mapData.paths.map((item, index) => {
            const isSelected =
              normalizedSelected &&
              normalizeName(item.name) === normalizedSelected

            return (
              <path
                key={item.code || index}
                d={item.d}
                className={
                  isSelected
                    ? 'wilaya-map-shape selected'
                    : 'wilaya-map-shape'
                }
                onClick={() => onSelectWilaya?.(item.name)}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onSelectWilaya?.(item.name)
                  }
                }}
                tabIndex={0}
                role="button"
                aria-pressed={Boolean(isSelected)}
                aria-label={
                  item.number
                    ? `${item.number} - ${item.name}`
                    : item.name
                }
              >
                <title>
                  {item.number ? `${item.number} - ${item.name}` : item.name}
                </title>
              </path>
            )
          })}

          {/* أرقام الولايات */}
          <g className="wilaya-map-numbers" pointerEvents="none">
            {mapData.paths.map((item, index) => {
              if (!item.number) return null

              const isSelected =
                normalizedSelected &&
                normalizeName(item.name) === normalizedSelected

              return (
                <g
                  key={`number-${item.code || index}`}
                  transform={`translate(${item.center.x}, ${item.center.y})`}
                  className={
                    isSelected
                      ? 'wilaya-map-number selected'
                      : 'wilaya-map-number'
                  }
                >
                  <circle
                    r="11"
                    className="wilaya-map-number-bg"
                  />

                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="wilaya-map-number-text"
                  >
                    {item.number}
                  </text>
                </g>
              )
            })}
          </g>
        </svg>
      </div>

      <footer className="wilaya-map-footer">
        <span>
          🇩🇿 {ar ? 'عدد الولايات: 69' : 'Nombre de wilayas : 69'}
        </span>

        <span>
          {ar
            ? 'الأرقام تمثل الرموز الرسمية للولايات.'
            : 'Les numéros représentent les codes des wilayas.'}
        </span>

        <span>
          {ar
            ? 'المصدر: بيانات الحدود الجغرافية GeoJSON'
            : 'Source : données géographiques GeoJSON'}
        </span>
      </footer>
    </section>
  )
}

export default WilayaMap