import React, { useState } from 'react'
import { supabase } from '../supabase'

export default function RegisterScreen({ onSuccess, onBack }) {
  const [accountType, setAccountType] = useState('volunteer')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!fullName.trim()) {
      setMessage('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644 \u0623\u0648 \u0627\u0633\u0645 \u0627\u0644\u062c\u0645\u0639\u064a\u0629.')
      return
    }
    if (!email.trim() || !password) {
      setMessage('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a \u0648\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631.')
      return
    }
    if (password !== confirmPassword) {
      setMessage('\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0648\u062a\u0623\u0643\u064a\u062f\u0647\u0627 \u063a\u064a\u0631 \u0645\u062a\u0637\u0627\u0628\u0642\u064a\u0646.')
      return
    }
    if (!acceptedTerms) {
      setMessage('\u064a\u0631\u062c\u0649 \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629 \u0639\u0644\u0649 \u0627\u0644\u0634\u0631\u0648\u0637 \u0648\u0627\u0644\u0623\u062d\u0643\u0627\u0645.')
      return
    }

    setSubmitting(true)
    setMessage('')
    try {
      if (supabase && supabase.auth && typeof supabase.auth.signUp === 'function') {
        await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim(), phone: phone.trim(), role: accountType }
          }
        })
      }
      if (typeof onSuccess === 'function') {
        onSuccess({
          profile: {
            id: email.trim(),
            full_name: fullName.trim(),
            role: accountType
          }
        })
      }
    } catch (err) {
      setMessage(err?.message || '\u062a\u0639\u0630\u0631 \u0625\u062a\u0645\u0627\u0645 \u0627\u0644\u062a\u0633\u062c\u064a\u0644.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div dir="rtl" style={{ maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 8px 24px rgba(15,37,68,0.1)' }}>
      <h2 style={{ margin: '0 0 6px', color: '#0f2544', fontWeight: 800 }}>{'\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628 \u062c\u062f\u064a\u062f'}</h2>
      <p style={{ margin: '0 0 14px', color: '#4b5563', fontSize: 13 }}>{'\u0645\u0631\u062d\u0628\u0627\u064b \u0628\u0643 \u0641\u064a \u0645\u0646\u0635\u0629 \u0645\u062a\u0637\u0648\u0639 DZ'}</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <button
          type="button"
          onClick={() => setAccountType('volunteer')}
          style={{ flex: 1, padding: '8px 12px', borderRadius: 999, border: '1.5px solid #1b6b46', background: accountType === 'volunteer' ? '#1b6b46' : '#fff', color: accountType === 'volunteer' ? '#fff' : '#1b6b46', fontWeight: 800, cursor: 'pointer' }}
        >
          {'\u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0643\u0645\u062a\u0637\u0648\u0639'}
        </button>
        <button
          type="button"
          onClick={() => setAccountType('association')}
          style={{ flex: 1, padding: '8px 12px', borderRadius: 999, border: '1.5px solid #1b6b46', background: accountType === 'association' ? '#1b6b46' : '#fff', color: accountType === 'association' ? '#fff' : '#1b6b46', fontWeight: 800, cursor: 'pointer' }}
        >
          {'\u062a\u0633\u062c\u064a\u0644 \u0643\u062c\u0645\u0639\u064a\u0629'}
        </button>
      </div>

      {message ? (
        <div style={{ marginBottom: 12, padding: 10, borderRadius: 10, background: '#fef2f2', color: '#991b1b', fontSize: 12, fontWeight: 700 }}>
          {message}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input type="text" placeholder={'\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644'} value={fullName} onChange={(e) => setFullName(e.target.value)} style={{ height: 42, borderRadius: 10, border: '1px solid #cbd5e1', padding: '0 12px' }} />
        <input type="text" placeholder={'\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641'} value={phone} onChange={(e) => setPhone(e.target.value)} style={{ height: 42, borderRadius: 10, border: '1px solid #cbd5e1', padding: '0 12px' }} />
        <input type="email" placeholder={'\u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a'} value={email} onChange={(e) => setEmail(e.target.value)} style={{ height: 42, borderRadius: 10, border: '1px solid #cbd5e1', padding: '0 12px' }} />
        <input type="password" placeholder={'\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631'} value={password} onChange={(e) => setPassword(e.target.value)} style={{ height: 42, borderRadius: 10, border: '1px solid #cbd5e1', padding: '0 12px' }} />
        <input type="password" placeholder={'\u062a\u0623\u0643\u064a\u062f \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ height: 42, borderRadius: 10, border: '1px solid #cbd5e1', padding: '0 12px' }} />

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#334155', fontWeight: 700 }}>
          <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} />
          <span>{'\u0623\u0648\u0627\u0641\u0642 \u0639\u0644\u0649 \u0627\u0644\u0634\u0631\u0648\u0637 \u0648\u0627\u0644\u0623\u062d\u0643\u0627\u0645 \u0648\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u062e\u0635\u0648\u0635\u064a\u0629'}</span>
        </label>

        <button type="submit" disabled={submitting} style={{ height: 44, borderRadius: 999, border: 'none', background: '#0f2544', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
          {submitting ? '\u062c\u0627\u0631\u064a \u0627\u0644\u0625\u0646\u0634\u0627\u0621...' : '\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628'}
        </button>

        {typeof onBack === 'function' ? (
          <button type="button" onClick={onBack} style={{ height: 40, borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', color: '#0f2544', fontWeight: 700, cursor: 'pointer' }}>
            {'\u0627\u0644\u0639\u0648\u062f\u0629'}
          </button>
        ) : null}
      </form>
    </div>
  )
}
