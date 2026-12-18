import React, { useState } from 'react'
import ExternalImage from './ExternalImage'
import { DZ_CURATED_EXTERNAL_IMAGES } from './externalImageUtils'

const DEFAULT_STORIES = [
  {
    id: 'st-1',
    name: '\u0623\u0645\u064a\u0646',
    role: '\u0645\u062a\u0637\u0648\u0639 \u0628\u064a\u0626\u064a',
    title: '\u063a\u0631\u0633 150 \u0634\u062c\u0631\u0629 \u0641\u064a \u0627\u0644\u062d\u064a',
    detail: '\u0645\u0628\u0627\u062f\u0631\u0629 \u0645\u064a\u062f\u0627\u0646\u064a\u0629 \u0635\u0628\u0627\u062d\u064a\u0629 \u0628\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0634\u0628\u0627\u0628 \u0648\u0627\u0644\u062c\u0645\u0639\u064a\u0627\u062a \u0627\u0644\u0645\u062d\u0644\u064a\u0629.',
    image: DZ_CURATED_EXTERNAL_IMAGES.volunteerTree[0]
  },
  {
    id: 'st-2',
    name: '\u064a\u0627\u0633\u0645\u064a\u0646',
    role: '\u0645\u0646\u0633\u0642\u0629 \u062a\u0636\u0627\u0645\u0646',
    title: '\u0642\u0627\u0641\u0644\u0629 \u0627\u0644\u062f\u0641\u0621 \u0648\u0627\u0644\u062a\u0636\u0627\u0645\u0646',
    detail: '\u062a\u062c\u0647\u064a\u0632 \u0648\u062a\u0648\u0632\u064a\u0639 \u0627\u0644\u0637\u0631\u0648\u062f \u0627\u0644\u062e\u064a\u0631\u064a\u0629 \u0644\u0644\u0639\u0627\u0626\u0644\u0627\u062a \u0627\u0644\u0645\u062d\u062a\u0627\u062c\u0629.',
    image: DZ_CURATED_EXTERNAL_IMAGES.communityAid[0]
  },
  {
    id: 'st-3',
    name: '\u0628\u0644\u0627\u0644',
    role: '\u0645\u062a\u0637\u0648\u0639 \u062a\u0631\u0627\u062b \u0648\u062b\u0642\u0627\u0641\u0629',
    title: '\u062c\u0648\u0644\u0629 \u062a\u0648\u0639\u064a\u0629 \u0641\u064a \u0645\u0639\u0627\u0644\u0645 \u0627\u0644\u062c\u0632\u0627\u0626\u0631',
    detail: '\u062a\u0648\u062b\u064a\u0642 \u0648\u062a\u0639\u0631\u064a\u0641 \u0627\u0644\u0646\u0627\u0634\u0626\u0629 \u0628\u0627\u0644\u062a\u0631\u0627\u062b \u0627\u0644\u062c\u0632\u0627\u0626\u0631\u064a \u0648\u0627\u0644\u0639\u0645\u0644 \u0627\u0644\u0645\u062c\u062a\u0645\u0639\u064a.',
    image: DZ_CURATED_EXTERNAL_IMAGES.heroAlgiers[0]
  },
  {
    id: 'st-4',
    name: '\u0633\u0644\u0645\u0649',
    role: '\u0645\u062a\u0637\u0648\u0639\u0629 \u0625\u0633\u0639\u0627\u0641 \u0648\u062a\u0648\u0639\u064a\u0629',
    title: '\u0648\u0631\u0634\u0629 \u0627\u0644\u0625\u0633\u0639\u0627\u0641\u0627\u062a \u0627\u0644\u0623\u0648\u0644\u064a\u0629',
    detail: '\u062a\u062f\u0631\u064a\u0628 \u0639\u0645\u0644\u064a \u0644\u0644\u0645\u062a\u0637\u0648\u0639\u064a\u0646 \u0648\u0637\u0644\u0628\u0629 \u0627\u0644\u062c\u0627\u0645\u0639\u0627\u062a.',
    image: DZ_CURATED_EXTERNAL_IMAGES.algeriaNature[0]
  }
]

export default function FriendsStoriesBar({ stories = DEFAULT_STORIES }) {
  const [activeIndex, setActiveIndex] = useState(null)

  const currentStory =
    activeIndex !== null && stories[activeIndex] ? stories[activeIndex] : null

  const handlePrev = () => {
    if (activeIndex === null) return
    setActiveIndex((prev) => (prev - 1 + stories.length) % stories.length)
  }

  const handleNext = () => {
    if (activeIndex === null) return
    setActiveIndex((prev) => (prev + 1) % stories.length)
  }

  return (
    <div dir="rtl" style={{ fontFamily: '"Cairo", "Tajawal", sans-serif', margin: '10px 0 14px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          overflowX: 'auto',
          padding: '10px 12px',
          borderRadius: '14px',
          background: '#ffffff',
          border: '1px solid #e2e8f0'
        }}
      >
        {stories.map((story, idx) => (
          <button
            key={story.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              flexShrink: 0,
              fontFamily: '"Cairo", "Tajawal", sans-serif'
            }}
          >
            <span
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '9999px',
                padding: '2.5px',
                background: 'linear-gradient(135deg, #1b6b46, #d4af37)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ExternalImage
                src={story.image}
                alt={story.name}
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '9999px',
                  border: '2px solid #ffffff'
                }}
              />
            </span>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f2544' }}>
              {story.name}
            </span>
          </button>
        ))}
      </div>

      {currentStory ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveIndex(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 60
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '460px',
              background: '#ffffff',
              borderRadius: '18px',
              overflow: 'hidden',
              border: '2px solid #d4af37',
              boxShadow: '0 20px 45px rgba(0, 0, 0, 0.35)',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '15px', color: '#0f2544', display: 'block' }}>
                  {currentStory.name}
                </strong>
                <span style={{ fontSize: '12px', color: '#1b6b46', fontWeight: 700 }}>
                  {currentStory.role}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label={'\u0625\u063a\u0644\u0627\u0642 \u0627\u0644\u0642\u0635\u0629'}
                style={{
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  color: '#0f2544',
                  fontFamily: '"Cairo", "Tajawal", sans-serif',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                {'✕ \u0625\u063a\u0644\u0627\u0642'}
              </button>
            </div>

            <ExternalImage
              src={currentStory.image}
              alt={currentStory.title}
              style={{ width: '100%', height: '220px', borderRadius: '12px' }}
            />

            <h3 style={{ margin: 0, fontSize: '16px', color: '#0f2544' }}>
              {currentStory.title}
            </h3>
            <p style={{ margin: 0, fontSize: '13.5px', color: '#334155', lineHeight: 1.65 }}>
              {currentStory.detail}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginTop: '4px' }}>
              <button
                type="button"
                onClick={handlePrev}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #1b6b46',
                  background: '#ffffff',
                  color: '#1b6b46',
                  fontFamily: '"Cairo", "Tajawal", sans-serif',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                {'→ \u0627\u0644\u0642\u0635\u0629 \u0627\u0644\u0633\u0627\u0628\u0642\u0629'}
              </button>
              <button
                type="button"
                onClick={handleNext}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#1b6b46',
                  color: '#ffffff',
                  fontFamily: '"Cairo", "Tajawal", sans-serif',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                {'\u0627\u0644\u0642\u0635\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629 ←'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
