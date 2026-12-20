import { useState } from 'react'

const ROLE_PRESETS = {
  volunteer: {
    label: '\u0645\u062a\u0637\u0648\u0639',
    prompts: [
      {
        title: '\u0627\u0642\u062a\u0631\u0627\u062d \u0645\u0628\u0627\u062f\u0631\u0629 \u0628\u064a\u0626\u064a\u0629 \u0641\u064a \u0627\u0644\u062d\u064a',
        text: '\u0645\u0628\u0627\u062f\u0631\u0629 "\u0623\u062e\u0636\u0631 \u0648\u0623\u062c\u0645\u0644": \u062a\u0646\u0638\u064a\u0645 \u064a\u0648\u0645 \u0644\u0644\u062a\u0634\u062c\u064a\u0631 \u0648\u062a\u0648\u0639\u064a\u0629 \u0627\u0644\u0633\u0643\u0627\u0646 \u0628\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0645\u062a\u0637\u0648\u0639\u064a\u0646 \u0648\u0627\u0644\u062c\u0645\u0639\u064a\u0627\u062a \u0627\u0644\u0645\u062d\u0644\u064a\u0629 \u0645\u0639 \u062a\u0648\u062b\u064a\u0642 \u0627\u0644\u0646\u062a\u0627\u0626\u062c \u0627\u0644\u0645\u064a\u062f\u0627\u0646\u064a\u0629.'
      },
      {
        title: '\u0635\u064a\u0627\u063a\u0629 \u0645\u0646\u0634\u0648\u0631 \u0645\u064a\u062f\u0627\u0646\u064a \u0644\u0644\u0645\u062c\u062a\u0645\u0639',
        text: '\u0628\u0633\u0648\u0627\u0639\u062f \u0627\u0644\u0645\u062a\u0637\u0648\u0639\u064a\u0646 \u0646\u062d\u0648\u0644 \u0627\u0644\u0645\u0628\u0627\u062f\u0631\u0627\u062a \u0627\u0644\u0627\u062c\u062a\u0645\u0627\u0639\u064a\u0629 \u0625\u0644\u0649 \u0623\u062b\u0631 \u062d\u0642\u064a\u0642\u064a \u0641\u064a \u0645\u062d\u064a\u0637\u0646\u0627. \u0634\u0627\u0631\u0643\u0648\u0646\u0627 \u0641\u064a \u0645\u062a\u0637\u0648\u0639 DZ!'
      }
    ]
  },
  association: {
    label: '\u062c\u0645\u0639\u064a\u0629',
    prompts: [
      {
        title: '\u0635\u064a\u0627\u063a\u0629 \u0648\u0635\u0641 \u0641\u0631\u0635\u0629 \u062a\u0637\u0648\u0639 \u0644\u0644\u062c\u0645\u0639\u064a\u0629',
        text: '\u062a\u0639\u0644\u0646 \u0627\u0644\u062c\u0645\u0639\u064a\u0629 \u0639\u0646 \u0641\u062a\u062d \u0628\u0627\u0628 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0644\u0644\u0645\u062a\u0637\u0648\u0639\u064a\u0646 \u0641\u064a \u0628\u0631\u0646\u0627\u0645\u062c \u0627\u0644\u062e\u062f\u0645\u0629 \u0627\u0644\u0645\u062c\u062a\u0645\u0639\u064a\u0629 \u0648\u0627\u0644\u062a\u0643\u0627\u0641\u0644 \u0627\u0644\u0645\u062d\u0644\u064a \u0648\u0641\u0642 \u062c\u062f\u0648\u0644 \u0645\u0646\u0638\u0645 \u0648\u062a\u0648\u062b\u064a\u0642 \u0631\u0633\u0645\u064a \u0644\u0644\u0645\u0634\u0627\u0631\u0643\u0627\u062a.'
      },
      {
        title: '\u062e\u0637\u0629 \u062a\u0646\u0633\u064a\u0642 \u0642\u0627\u0641\u0644\u0629 \u062a\u0636\u0627\u0645\u0646\u064a\u0629',
        text: '\u062a\u062d\u062f\u064a\u062f \u0642\u0648\u0627\u0626\u0645 \u0627\u0644\u0627\u062d\u062a\u064a\u0627\u062c\u0627\u062a\u060c \u062a\u0648\u0632\u064a\u0639 \u0623\u062f\u0648\u0627\u0631 \u0627\u0644\u0645\u062a\u0637\u0648\u0639\u064a\u0646 (\u0641\u0631\u0632\u060c \u062a\u0648\u0632\u064a\u0639\u060c \u062a\u0648\u062b\u064a\u0642)\u060c \u0648\u062a\u062d\u062f\u064a\u062f \u0645\u0648\u0639\u062f \u0648\u0646\u0642\u0637\u0629 \u0627\u0646\u0637\u0644\u0627\u0642 \u0648\u0627\u0636\u062d\u0629.'
      }
    ]
  },
  member: {
    label: '\u0639\u0636\u0648',
    prompts: [
      {
        title: '\u0625\u0631\u0634\u0627\u062f \u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u0645\u062a\u0637\u0648\u0639 DZ',
        text: '\u0627\u0633\u062a\u0639\u0631\u0636 \u0627\u0644\u0641\u0631\u0635 \u0627\u0644\u0645\u062a\u0627\u062d\u0629\u060c \u0627\u0646\u0636\u0645 \u0625\u0644\u0649 \u0627\u0644\u0645\u0628\u0627\u062f\u0631\u0627\u062a \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629 \u0644\u0648\u0644\u0627\u064a\u062a\u0643\u060c \u0648\u062a\u0641\u0627\u0639\u0644 \u0645\u0639 \u0645\u0646\u0634\u0648\u0631\u0627\u062a \u0627\u0644\u0645\u062c\u062a\u0645\u0639 \u0628\u0643\u0644 \u0633\u0647\u0648\u0644\u0629.'
      }
    ]
  }
}

export default function AIAssistant({ userName = '\u0639\u0628\u062f \u0627\u0644\u0628\u0627\u0633\u0637' }) {
  const [role, setRole] = useState('volunteer')
  const [input, setInput] = useState('')
  const [copiedId, setCopiedId] = useState('')
  const [messages, setMessages] = useState([
    {
      id: 'welcome-ai',
      sender: 'ai',
      text: '\u0623\u0647\u0644\u0627\u064b \u0628\u0643 \u0641\u064a \u0645\u0633\u0627\u0639\u062f \u0645\u062a\u0637\u0648\u0639 DZ \u0627\u0644\u0630\u0643\u064a. \u0627\u062e\u062a\u0631 \u0627\u0642\u062a\u0631\u0627\u062d\u0627\u064b \u0633\u0631\u064a\u0639\u0627\u064b \u0623\u0648 \u0627\u0643\u062a\u0628 \u0633\u0624\u0627\u0644\u0643.'
    }
  ])

  const handleSend = (text, presetReply = '') => {
    const clean = (text || '').trim()
    if (!clean) return
    const reply =
      presetReply ||
      '\u0628\u0635\u0641\u0629 (' +
        ROLE_PRESETS[role].label +
        ') \u0628\u062e\u0635\u0648\u0635 "' +
        clean +
        '": \u0646\u0642\u062a\u0631\u062d \u062a\u062d\u062f\u064a\u062f \u0647\u062f\u0641 \u0627\u0644\u0645\u0628\u0627\u062f\u0631\u0629\u060c \u062a\u0648\u0632\u064a\u0639 \u0627\u0644\u0623\u062f\u0648\u0627\u0631 \u0628\u0648\u0636\u0648\u062d\u060c \u0648\u0646\u0634\u0631 \u0627\u0644\u062a\u0641\u0627\u0635\u064a\u0644 \u0648\u0627\u0644\u0635\u0648\u0631 \u0627\u0644\u0645\u064a\u062f\u0627\u0646\u064a\u0629 \u0639\u0628\u0631 \u0645\u0646\u0635\u0629 \u0645\u062a\u0637\u0648\u0639 DZ.'

    setMessages((prev) => [
      ...prev,
      { id: 'u-' + Date.now(), sender: 'user', text: clean },
      { id: 'a-' + (Date.now() + 1), sender: 'ai', text: reply }
    ])
    setInput('')
  }

  const handleCopy = async (id, text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
      }
      setCopiedId(id)
      setTimeout(() => setCopiedId(''), 1800)
    } catch { /* ignored */ }
  }

  return (
    <div
      dir="rtl"
      style={{
        fontFamily: '"Cairo", "Tajawal", sans-serif',
        border: '1px solid #cbd5e1',
        borderRadius: '16px',
        padding: '14px',
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <strong style={{ fontSize: '15px', color: '#0f2544' }}>
          {'🤖 \u0627\u0644\u0645\u0633\u0627\u0639\u062f \u0627\u0644\u0630\u0643\u064a - \u0645\u062a\u0637\u0648\u0639 DZ'}
        </strong>
        <div style={{ display: 'flex', gap: '6px' }}>
          {Object.entries(ROLE_PRESETS).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRole(key)}
              style={{
                padding: '5px 12px',
                borderRadius: '999px',
                border: role === key ? '1.5px solid #1b6b46' : '1px solid #cbd5e1',
                background: role === key ? '#1b6b46' : '#f8fafc',
                color: role === key ? '#ffffff' : '#0f2544',
                fontFamily: '"Cairo", "Tajawal", sans-serif',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              {cfg.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {ROLE_PRESETS[role].prompts.map((p) => (
          <button
            key={p.title}
            type="button"
            onClick={() => handleSend(p.title, p.text)}
            style={{
              padding: '6px 12px',
              borderRadius: '999px',
              border: '1px solid #1b6b46',
              background: '#f0fdf4',
              color: '#1b6b46',
              fontFamily: '"Cairo", "Tajawal", sans-serif',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              padding: '10px 12px',
              borderRadius: '12px',
              background: m.sender === 'user' ? '#e0f2fe' : '#f8fafc',
              border: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '8px'
            }}
          >
            <div style={{ fontSize: '13px', color: '#0f2544', lineHeight: 1.65 }}>
              <strong>{m.sender === 'user' ? userName : '\u0627\u0644\u0645\u0633\u0627\u0639\u062f \u0627\u0644\u0630\u0643\u064a'}: </strong>
              <span>{m.text}</span>
            </div>
            {m.sender === 'ai' ? (
              <button
                type="button"
                onClick={() => handleCopy(m.id, m.text)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#0f2544',
                  fontFamily: '"Cairo", "Tajawal", sans-serif',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                {copiedId === m.id ? '✓ \u062a\u0645 \u0627\u0644\u0646\u0633\u062e' : '📋 \u0646\u0633\u062e'}
              </button>
            ) : null}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleSend(input)
        }}
        style={{ display: 'flex', gap: '8px' }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={'\u0627\u0643\u062a\u0628 \u0637\u0644\u0628\u0643 \u0644\u0627\u0642\u062a\u0631\u0627\u062d \u0645\u0628\u0627\u062f\u0631\u0629 \u0623\u0648 \u0635\u064a\u0627\u063a\u0629 \u0648\u0635\u0641...'}
          style={{
            flex: 1,
            padding: '9px 12px',
            borderRadius: '10px',
            border: '1px solid #cbd5e1',
            fontFamily: '"Cairo", "Tajawal", sans-serif'
          }}
        />
        <button
          type="submit"
          style={{
            padding: '9px 16px',
            borderRadius: '10px',
            border: 'none',
            background: '#1b6b46',
            color: '#ffffff',
            fontFamily: '"Cairo", "Tajawal", sans-serif',
            fontWeight: 800,
            cursor: 'pointer'
          }}
        >
          {'\u0625\u0631\u0633\u0627\u0644'}
        </button>
      </form>
    </div>
  )
}
