import React, { useState } from 'react'
import ExternalImage from './ExternalImage'
import { DZ_CURATED_EXTERNAL_IMAGES } from './externalImageUtils'

export default function OpportunitiesView({ searchQuery = '', onBack }) {
  const [applied, setApplied] = useState({})
  const items = [
    {
      id: '1',
      title: '\u062d\u0645\u0644\u0629 \u062a\u0634\u062c\u064a\u0631 \u0648\u062d\u0645\u0627\u064a\u0629 \u0627\u0644\u0628\u064a\u0626\u0629',
      wilaya: '\u0627\u0644\u062c\u0632\u0627\u0626\u0631 \u0627\u0644\u0639\u0627\u0635\u0645\u0629',
      img: DZ_CURATED_EXTERNAL_IMAGES.volunteerTree[0]
    },
    {
      id: '2',
      title: '\u0642\u0627\u0641\u0644\u0629 \u062a\u0636\u0627\u0645\u0646 \u0648\u062f\u0639\u0645 \u0627\u0644\u0639\u0627\u0626\u0644\u0627\u062a',
      wilaya: '\u0648\u0647\u0631\u0627\u0646',
      img: DZ_CURATED_EXTERNAL_IMAGES.communityAid[0]
    }
  ]
  const q = (searchQuery || '').trim().toLowerCase()
  const filtered = q ? items.filter((i) => (i.title + ' ' + i.wilaya).toLowerCase().includes(q)) : items

  return (
    <div dir="rtl" style={{ background: '#fff', borderRadius: 18, padding: 18, boxShadow: '0 8px 20px rgba(15,37,68,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: '#0f2544', fontWeight: 800 }}>{'\u0641\u0631\u0635 \u0627\u0644\u062a\u0637\u0648\u0639 \u0627\u0644\u0645\u062a\u0627\u062d\u0629'}</h2>
        {onBack ? <button type="button" onClick={onBack} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700 }}>{'\u0631\u062c\u0648\u0639'}</button> : null}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
        {filtered.map((item) => (
          <div key={item.id} style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 12 }}>
            <ExternalImage src={item.img} fallbackUrls={DZ_CURATED_EXTERNAL_IMAGES.algeriaNature} alt={item.title} className="w-full h-36 rounded-xl mb-2" style={{ width: '100%', height: 140, borderRadius: 10, marginBottom: 8 }} />
            <h3 style={{ margin: '0 0 4px', fontSize: 15, color: '#0f2544' }}>{item.title}</h3>
            <p style={{ margin: '0 0 10px', fontSize: 12, color: '#475569' }}>{'\u0627\u0644\u0648\u0644\u0627\u064a\u0629: ' + item.wilaya}</p>
            <button
              type="button"
              onClick={() => setApplied((p) => ({ ...p, [item.id]: !p[item.id] }))}
              style={{ width: '100%', padding: '8px 12px', borderRadius: 999, border: 'none', background: applied[item.id] ? '#0f2544' : '#1b6b46', color: '#fff', fontWeight: 800, cursor: 'pointer' }}
            >
              {applied[item.id] ? '\u062a\u0645 \u062a\u0633\u062c\u064a\u0644 \u0637\u0644\u0628 \u0627\u0644\u062a\u0637\u0648\u0639' : '\u0627\u0644\u062a\u0637\u0648\u0639 \u0641\u064a \u0647\u0630\u0647 \u0627\u0644\u0641\u0631\u0635\u0629'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
