import React, { useState } from 'react'

class PanoramaErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return null
    }
    return this.props.children
  }
}

function PanoramaBoard({ ar, onExplore }) {
  const [selectedLandmark, setSelectedLandmark] = useState('sidi-khaled')

  const flagDataUrl =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200">
        <rect width="150" height="200" fill="#006233"/>
        <rect x="150" width="150" height="200" fill="#ffffff"/>
        <path d="M174 62 A42 42 0 1 0 174 138 A33 33 0 1 1 174 62 Z" fill="#d21034"/>
        <polygon points="184,86 189,99 203,99 192,107 196,120 184,112 172,120 176,107 165,99 179,99" fill="#d21034"/>
      </svg>`
    )

  const landmarks = {
    'sidi-khaled': {
      title: ar ? 'سيدي خالد - بسكرة' : 'Sidi Khaled - Biskra',
      desc: ar
        ? 'مسجد وضريح سيدي خالد بن سنان التاريخي وواحات النخيل والعمارة الصحراوية التقليدية.'
        : 'Historic Mosque & Mausoleum of Sidi Khaled Ibn Sinan, palm oases, and Saharan heritage.'
    },
    algiers: {
      title: ar ? 'مقام الشهيد - الجزائر' : 'Maqam Echahid - Algiers',
      desc: ar
        ? 'رمز الذاكرة الوطنية في الجزائر العاصمة ومركز للمبادرات المجتمعية.'
        : 'National monument in Algiers connected to volunteer initiatives.'
    },
    constantine: {
      title: ar ? 'الجسور المعلقة - قسنطينة' : 'Suspended Bridges - Constantine',
      desc: ar
        ? 'هندسة تاريخية فريدة في مدينة الجسور المعلقة.'
        : 'Iconic bridges and cultural heritage in Constantine.'
    },
    timgad: {
      title: ar ? 'الآثار الرومانية - تيمقاد' : 'Roman Ruins - Timgad',
      desc: ar
        ? 'موقع أثري وتراثي يرتبط بالتراث الوطني والعمل التطوعي.'
        : 'Historic heritage site linked to cultural preservation.'
    }
  }

  const activeInfo = landmarks[selectedLandmark] || landmarks['sidi-khaled']

  return (
    <section
      id="dz-national-panorama-banner"
      dir={ar ? 'rtl' : 'ltr'}
      className="dz-pano-board dz-interactive-map-stage"
      aria-label={ar ? 'بانوراما المعالم الوطنية' : 'National Landmarks Panorama'}
    >
      <div className="dz-pano-grid">
        <div className="dz-pano-side dz-pano-right">
          <div className="dz-pano-badge">
            {ar ? 'سيدي خالد - بسكرة' : 'Sidi Khaled - Biskra'}
          </div>
          <ul className="dz-pano-list">
            <li>{ar ? 'مسجد وضريح سيدي خالد بن سنان التاريخي' : 'Historic Mosque & Mausoleum of Sidi Khaled Ibn Sinan'}</li>
            <li>{ar ? 'واحات النخيل' : 'Palm Oases'}</li>
            <li>{ar ? 'العمارة الصحراوية التقليدية' : 'Traditional Saharan Architecture'}</li>
          </ul>
        </div>

        <div className="dz-pano-center-stage dz-map-backdrop">
          <img
            src={flagDataUrl}
            alt={ar ? 'العلم الوطني الجزائري' : 'Algerian National Flag'}
            className="dz-pano-flag-bg"
          />
          <div className="dz-pano-center-content">
            <div className="dz-pano-logo">{ar ? 'متطوع DZ' : 'MOTATAWI DZ'}</div>
            <svg className="dz-pano-map-interactive" viewBox="0 0 220 175" aria-label={ar ? 'خريطة الجزائر التفاعلية' : 'Interactive Map of Algeria'}>
              <path
                d="M66 14 L126 10 L166 32 L186 74 L158 128 L112 164 L68 144 L32 106 L28 56 Z"
                fill="rgba(9, 45, 86, 0.56)"
                stroke="#f5c542"
                strokeWidth="3"
              />
              <line x1="118" y1="88" x2="104" y2="28" stroke="#ffd54f" strokeWidth="1.8" strokeDasharray="4 3" />
              <line x1="118" y1="88" x2="144" y2="34" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="4 3" />
              <line x1="118" y1="88" x2="132" y2="54" stroke="#34d399" strokeWidth="1.8" strokeDasharray="4 3" />

              <circle
                cx="104" cy="28" r="5"
                fill={selectedLandmark === 'algiers' ? '#ffffff' : '#38bdf8'}
                stroke="#092d56" strokeWidth="1.5"
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedLandmark('algiers')}
              />
              <circle
                cx="144" cy="34" r="5"
                fill={selectedLandmark === 'constantine' ? '#ffffff' : '#34d399'}
                stroke="#092d56" strokeWidth="1.5"
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedLandmark('constantine')}
              />
              <circle
                cx="132" cy="54" r="5"
                fill={selectedLandmark === 'timgad' ? '#ffffff' : '#f59e0b'}
                stroke="#092d56" strokeWidth="1.5"
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedLandmark('timgad')}
              />
              <circle
                cx="118" cy="88" r="8"
                fill="#ffd54f"
                stroke="#0b6b3a" strokeWidth="2.5"
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedLandmark('sidi-khaled')}
              />
            </svg>

            <div className="dz-map-node-bar">
              <button type="button" className={selectedLandmark === 'sidi-khaled' ? 'active' : ''} onClick={() => setSelectedLandmark('sidi-khaled')}>
                {ar ? 'سيدي خالد' : 'Sidi Khaled'}
              </button>
              <button type="button" className={selectedLandmark === 'algiers' ? 'active' : ''} onClick={() => setSelectedLandmark('algiers')}>
                {ar ? 'مقام الشهيد' : 'Algiers'}
              </button>
              <button type="button" className={selectedLandmark === 'constantine' ? 'active' : ''} onClick={() => setSelectedLandmark('constantine')}>
                {ar ? 'قسنطينة' : 'Constantine'}
              </button>
              <button type="button" className={selectedLandmark === 'timgad' ? 'active' : ''} onClick={() => setSelectedLandmark('timgad')}>
                {ar ? 'تيمقاد' : 'Timgad'}
              </button>
            </div>

            <div className="dz-map-active-info">
              <strong>{activeInfo.title}: </strong>
              <span>{activeInfo.desc}</span>
            </div>
          </div>
        </div>

        <div className="dz-pano-side dz-pano-left">
          <div className="dz-pano-badge">
            {ar ? 'المعالم الوطنية الكبرى' : 'Major National Landmarks'}
          </div>
          <ul className="dz-pano-list">
            <li>{ar ? 'مقام الشهيد بالعاصمة' : 'Maqam Echahid in Algiers'}</li>
            <li>{ar ? 'الجسور المعلقة بقسنطينة' : 'Suspended Bridges in Constantine'}</li>
            <li>{ar ? 'الآثار الرومانية بتيمقاد' : 'Roman Ruins of Timgad'}</li>
          </ul>
        </div>
      </div>

      <div className="dz-pano-footer">
        <p className="dz-pano-tagline">
          {ar ? 'بانوراما المعالم الوطنية .. من سيدي خالد إلى كل الجزائر' : 'National Landmarks Panorama .. From Sidi Khaled to All Algeria'}
        </p>
        <button type="button" className="dz-pano-cta" onClick={() => onExplore && onExplore()}>
          {ar ? 'استكشف المعالم والفرص' : 'Explore Landmarks & Opportunities'}
        </button>
      </div>
    </section>
  )
}

export default function NationalPanoramaBanner({ ar, onExplore }) {
  return (
    <PanoramaErrorBoundary>
      <PanoramaBoard ar={ar} onExplore={onExplore} />
    </PanoramaErrorBoundary>
  )
}
