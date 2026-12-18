import React from 'react'

export default function LeaderboardView({ onBack }) {
  const leaders = [
    { rank: 1, name: '\u0641\u0631\u064a\u0642 \u0627\u0644\u062e\u064a\u0631 \u0627\u0644\u0645\u064a\u062f\u0627\u0646\u064a', points: '420 \u0646\u0642\u0637\u0629' },
    { rank: 2, name: '\u0645\u0628\u0627\u062f\u0631\u0629 \u0627\u0644\u0628\u064a\u0626\u0629 \u0648\u0627\u0644\u0623\u0645\u0644', points: '365 \u0646\u0642\u0637\u0629' }
  ]
  return (
    <div dir="rtl" style={{ background: '#fff', borderRadius: 18, padding: 18, boxShadow: '0 8px 20px rgba(15,37,68,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: '#0f2544', fontWeight: 800 }}>{'\u0644\u0648\u062d\u0629 \u0627\u0644\u0634\u0631\u0641'}</h2>
        {onBack ? <button type="button" onClick={onBack} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700 }}>{'\u0631\u062c\u0648\u0639'}</button> : null}
      </div>
      {leaders.map((l) => (
        <div key={l.rank} style={{ display: 'flex', justifyContent: 'space-between', padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 8 }}>
          <strong>{'#' + l.rank + ' - ' + l.name}</strong>
          <span style={{ color: '#1b6b46', fontWeight: 800 }}>{l.points}</span>
        </div>
      ))}
    </div>
  )
}
