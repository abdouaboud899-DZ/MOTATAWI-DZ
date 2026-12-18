import React, { useState } from 'react'

export default function NetworkView({ onBack }) {
  const [connected, setConnected] = useState({})
  const members = [
    { id: 'm1', name: '\u062c\u0645\u0639\u064a\u0629 \u0627\u0644\u0633\u0644\u0627\u0645 \u0644\u0644\u0634\u0628\u0627\u0628', city: '\u0633\u064a\u062f\u064a \u062e\u0627\u0644\u062f' },
    { id: 'm2', name: '\u0646\u0627\u062f\u064a \u0627\u0644\u0639\u0645\u0644 \u0627\u0644\u062a\u0637\u0648\u0639\u064a', city: '\u0627\u0644\u062c\u0632\u0627\u0626\u0631' }
  ]
  return (
    <div dir="rtl" style={{ background: '#fff', borderRadius: 18, padding: 18, boxShadow: '0 8px 20px rgba(15,37,68,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: '#0f2544', fontWeight: 800 }}>{'\u0627\u0644\u0634\u0628\u0643\u0629 \u0648\u0627\u0644\u0623\u0635\u062f\u0642\u0627\u0621'}</h2>
        {onBack ? <button type="button" onClick={onBack} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700 }}>{'\u0631\u062c\u0648\u0639'}</button> : null}
      </div>
      {members.map((m) => (
        <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, border: '1px solid #e2e8f0', borderRadius: 12, marginBottom: 8 }}>
          <div><strong>{m.name}</strong><div style={{ fontSize: 12, color: '#64748b' }}>{m.city}</div></div>
          <button type="button" onClick={() => setConnected((p) => ({ ...p, [m.id]: !p[m.id] }))} style={{ padding: '6px 14px', borderRadius: 999, border: 'none', background: connected[m.id] ? '#0f2544' : '#1b6b46', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>{connected[m.id] ? '\u0645\u062a\u0635\u0644' : '\u062a\u0648\u0627\u0635\u0644'}</button>
        </div>
      ))}
    </div>
  )
}
