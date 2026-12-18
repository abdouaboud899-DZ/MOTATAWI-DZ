import React, { useState } from 'react'

export default function MessagesView({ onBack }) {
  const [msgs, setMsgs] = useState(['\u0645\u0631\u062d\u0628\u0627\u064b \u0628\u0643\u0645 \u0641\u064a \u0631\u0633\u0627\u0626\u0644 \u0645\u062a\u0637\u0648\u0639 DZ'])
  const [text, setText] = useState('')
  const send = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setMsgs((p) => [...p, text.trim()])
    setText('')
  }
  return (
    <div dir="rtl" style={{ background: '#fff', borderRadius: 18, padding: 18, boxShadow: '0 8px 20px rgba(15,37,68,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: '#0f2544', fontWeight: 800 }}>{'\u0627\u0644\u0631\u0633\u0627\u0626\u0644'}</h2>
        {onBack ? <button type="button" onClick={onBack} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700 }}>{'\u0631\u062c\u0648\u0639'}</button> : null}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
        {msgs.map((m, idx) => <div key={idx} style={{ padding: 10, borderRadius: 10, background: '#f1f5f9', fontSize: 13 }}>{m}</div>)}
      </div>
      <form onSubmit={send} style={{ display: 'flex', gap: 8 }}>
        <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={'\u0627\u0643\u062a\u0628 \u0631\u0633\u0627\u0644\u0629...'} style={{ flex: 1, height: 38, borderRadius: 999, border: '1px solid #cbd5e1', padding: '0 14px' }} />
        <button type="submit" style={{ padding: '0 16px', borderRadius: 999, border: 'none', background: '#0f2544', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>{'\u0625\u0631\u0633\u0627\u0644'}</button>
      </form>
    </div>
  )
}
