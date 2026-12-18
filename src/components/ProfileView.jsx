import React from 'react'

export default function ProfileView({ profile, onSignOut, onBack }) {
  return (
    <div dir="rtl" style={{ background: '#fff', borderRadius: 18, padding: 18, boxShadow: '0 8px 20px rgba(15,37,68,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: '#0f2544', fontWeight: 800 }}>{'\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062e\u0635\u064a'}</h2>
        {onBack ? <button type="button" onClick={onBack} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700 }}>{'\u0631\u062c\u0648\u0639'}</button> : null}
      </div>
      <p style={{ margin: '0 0 12px', color: '#334155', fontWeight: 700 }}>
        {'\u0627\u0644\u0627\u0633\u0645: ' + (profile?.full_name || '\u0632\u0627\u0626\u0631')}
      </p>
      {typeof onSignOut === 'function' ? (
        <button type="button" onClick={onSignOut} style={{ padding: '8px 16px', borderRadius: 999, border: 'none', background: '#0f2544', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
          {'\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062e\u0631\u0648\u062c'}
        </button>
      ) : null}
    </div>
  )
}
