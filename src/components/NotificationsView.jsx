import React from 'react'

export default function NotificationsView({ onBack }) {
  const list = [
    '\u062a\u0645 \u062a\u0641\u0639\u064a\u0644 \u0644\u0648\u062d\u0629 \u0627\u0644\u0645\u0628\u0627\u062f\u0631\u0627\u062a \u0627\u0644\u062a\u0637\u0648\u0639\u064a\u0629.',
    '\u062d\u0645\u0644\u0629 \u062a\u0634\u062c\u064a\u0631 \u062c\u062f\u064a\u062f\u0629 \u0645\u062a\u0627\u062d\u0629 \u0644\u0644\u0645\u0634\u0627\u0631\u0643\u0629.'
  ]
  return (
    <div dir="rtl" style={{ background: '#fff', borderRadius: 18, padding: 18, boxShadow: '0 8px 20px rgba(15,37,68,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: '#0f2544', fontWeight: 800 }}>{'\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a'}</h2>
        {onBack ? <button type="button" onClick={onBack} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700 }}>{'\u0631\u062c\u0648\u0639'}</button> : null}
      </div>
      {list.map((n, i) => <div key={i} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', marginBottom: 8, fontSize: 13 }}>{n}</div>)}
    </div>
  )
}
