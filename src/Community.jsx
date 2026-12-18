
import { useState } from 'react'
import PostFeed from './PostFeed'
import PeopleDirectory from './PeopleDirectory'

export default function Community({ profile, user, ar = true }) {
  const [activeTab, setActiveTab] = useState('posts')

  const tabs = [
    {
      id: 'posts',
      icon: '▤',
      ar: 'منشورات المجتمع',
      en: 'Community Posts'
    },
    {
      id: 'people',
      icon: '♙',
      ar: 'اكتشاف الأشخاص والجمعيات',
      en: 'Discover People & Associations'
    }
  ]

  return (
    <div className="community-page" dir={ar ? 'rtl' : 'ltr'}>
      <div className="community-heading">
        <span className="section-eyebrow">
          {ar ? 'مجتمع العطاء والتواصل' : 'VOLUNTEERING COMMUNITY'}
        </span>

        <h2>
          {ar ? 'المجتمع التطوعي' : 'Volunteering Community'}
        </h2>

        <p>
          {ar
            ? 'تواصل مع المتطوعين والجمعيات، وشارك تجاربك ومبادراتك.'
            : 'Connect with volunteers and associations, and share your experiences.'}
        </p>
      </div>

      <div
        className="community-tabs"
        role="tablist"
        aria-label={ar ? 'أقسام المجتمع' : 'Community sections'}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          margin: '20px 0',
          padding: '12px',
          background: 'var(--dz-green-light, #e5f3ed)',
          borderRadius: '16px'
        }}
      >
        {tabs.map(tab => {
          const active = activeTab === tab.id

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: '1 1 220px',
                minHeight: '48px',
                padding: '12px 16px',
                border: active
                  ? '2px solid #087f5b'
                  : '1px solid #d5e4dc',
                borderRadius: '12px',
                background: active ? '#087f5b' : '#ffffff',
                color: active ? '#ffffff' : '#174a8b',
                fontWeight: '700',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <span style={{ marginInlineEnd: '8px' }}>
                {tab.icon}
              </span>
              {ar ? tab.ar : tab.en}
            </button>
          )
        })}
      </div>

      <div className="community-tab-content">
        {activeTab === 'posts' && (
          <PostFeed
            profile={profile}
            user={user}
            ar={ar}
          />
        )}

        {activeTab === 'people' && (
          <PeopleDirectory
            profile={profile}
            user={user}
            ar={ar}
          />
        )}
      </div>
    </div>
  )
}
