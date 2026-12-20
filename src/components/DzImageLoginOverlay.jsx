import { useState } from 'react'
import { supabase } from '../supabase'

const DZ_ASSOCIATION_FIELDS = [
  '\u0627\u0644\u0639\u0645\u0644 \u0627\u0644\u062e\u064a\u0631\u064a \u0648\u0627\u0644\u0625\u0646\u0633\u0627\u0646\u064a \u0648\u0627\u0644\u062a\u0636\u0627\u0645\u0646 \u0627\u0644\u0627\u062c\u062a\u0645\u0627\u0639\u064a',
  '\u0627\u0644\u0628\u064a\u0626\u0629 \u0648\u0627\u0644\u062a\u0634\u062c\u064a\u0631 \u0648\u062d\u0645\u0627\u064a\u0629 \u0627\u0644\u0637\u0628\u064a\u0639\u0629',
  '\u0627\u0644\u0634\u0628\u0627\u0628 \u0648\u0627\u0644\u0637\u0641\u0648\u0644\u0629 \u0648\u0627\u0644\u062a\u062e\u064a\u064a\u0645',
  '\u0627\u0644\u062b\u0642\u0627\u0641\u0629 \u0648\u0627\u0644\u0641\u0646\u0648\u0646 \u0648\u062d\u0645\u0627\u064a\u0629 \u0627\u0644\u062a\u0631\u0627\u062b',
  '\u0627\u0644\u062a\u0631\u0628\u064a\u0629 \u0648\u0627\u0644\u062a\u0639\u0644\u064a\u0645 \u0648\u0627\u0644\u062a\u0643\u0648\u064a\u0646',
  '\u0627\u0644\u0635\u062d\u0629 \u0648\u0627\u0644\u0648\u0642\u0627\u064a\u0629 \u0648\u0627\u0644\u062a\u0648\u0639\u064a\u0629 \u0627\u0644\u0637\u0628\u064a\u0629',
  '\u0627\u0644\u0631\u064a\u0627\u0636\u0629 \u0648\u0627\u0644\u062a\u0631\u0641\u064a\u0647 \u0627\u0644\u0628\u062f\u0646\u064a',
  '\u0627\u0644\u0646\u0634\u0627\u0637 \u0627\u0644\u062f\u064a\u0646\u064a \u0648\u0627\u0644\u0645\u0633\u062c\u062f\u064a',
  '\u0627\u0644\u0646\u0634\u0627\u0637 \u0627\u0644\u0639\u0644\u0645\u064a \u0648\u0627\u0644\u0628\u062d\u062b \u0648\u0627\u0644\u0627\u0628\u062a\u0643\u0627\u0631',
  '\u0627\u0644\u0634\u0624\u0648\u0646 \u0627\u0644\u0627\u062c\u062a\u0645\u0627\u0639\u064a\u0629 \u0648\u0627\u0644\u0623\u0633\u0631\u0629 \u0648\u0630\u0648\u0648 \u0627\u0644\u0627\u062d\u062a\u064a\u0627\u062c\u0627\u062a \u0627\u0644\u062e\u0627\u0635\u0629',
  '\u0627\u0644\u0646\u0634\u0627\u0637 \u0627\u0644\u0645\u0647\u0646\u064a \u0648\u0627\u0644\u062d\u0631\u0641\u064a \u0648\u0627\u0644\u062a\u0646\u0645\u0648\u064a \u0627\u0644\u0645\u062d\u0644\u064a',
  '\u0627\u0644\u0645\u0648\u0627\u0637\u0646\u0629 \u0648\u0627\u0644\u0645\u062c\u062a\u0645\u0639 \u0627\u0644\u0645\u062f\u0646\u064a \u0648\u0627\u0644\u0639\u0645\u0644 \u0627\u0644\u062a\u0637\u0648\u0639\u064a \u0627\u0644\u0639\u0627\u0645'
]

export default function DzImageLoginOverlay({
  onLoginSuccess,
  onVolunteerRegisterClick,
  onAssociationClick,
  onGuestEnter,
  onForgotPassword
}) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [signupMode, setSignupMode] = useState(null) // 'volunteer' | 'association' | null
  const [fullName, setFullName] = useState('')
  const [accreditationNumber, setAccreditationNumber] = useState('')
  const [representativeName, setRepresentativeName] = useState('')
  const [phone, setPhone] = useState('')
  const [selectedActivityFields, setSelectedActivityFields] = useState([DZ_ASSOCIATION_FIELDS[0]])
  const [accreditationConfirmed, setAccreditationConfirmed] = useState(false)
  const [signupEmail, setSignupEmail] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [wilaya, setWilaya] = useState('')

  const isValidIdentifier = (val) => {
    const clean = (val || '').trim()
    if (!clean) return false
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)
    const phoneOk = /^(\+?213|0)?[567]\d{8}$/.test(clean.replace(/[\s-]/g, ''))
    return emailOk || phoneOk
  }

  const notify = (msg, error = false) => {
    setStatusMessage(msg)
    setIsError(error)
  }

  const toggleActivityField = (fieldLabel) => {
    setSelectedActivityFields((prev) => {
      if (prev.includes(fieldLabel)) {
        return prev.filter((item) => item !== fieldLabel)
      }
      return [...prev, fieldLabel]
    })
  }

  const handleVolunteerLogin = async (e) => {
    e.preventDefault()
    const cleanId = identifier.trim()

    if (!isValidIdentifier(cleanId)) {
      notify('\u0623\u062f\u062e\u0644 \u0628\u0631\u064a\u062f\u0627\u064b \u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a\u0627\u064b \u0623\u0648 \u0631\u0642\u0645 \u0647\u0627\u062a\u0641 \u062c\u0632\u0627\u0626\u0631\u064a\u0627\u064b \u0635\u062d\u064a\u062d\u0627\u064b.', true)
      return
    }
    if (!password || password.length < 4) {
      notify('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0635\u062d\u064a\u062d\u0629.', true)
      return
    }

    setSubmitting(true)
    notify('')
    try {
      const isEmail = cleanId.includes('@')
      if (isEmail && supabase && supabase.auth && typeof supabase.auth.signInWithPassword === 'function') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanId,
          password
        })
        if (error) {
          notify(error.message || '\u0641\u0634\u0644 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644.', true)
          setSubmitting(false)
          return
        }
        if (typeof onLoginSuccess === 'function') {
          onLoginSuccess({
            session: data?.session || null,
            profile: {
              id: data?.user?.id || cleanId,
              full_name: data?.user?.user_metadata?.full_name || cleanId,
              role: data?.user?.user_metadata?.role || 'volunteer'
            }
          })
        }
        setSubmitting(false)
        return
      }

      if (typeof onLoginSuccess === 'function') {
        onLoginSuccess({
          session: null,
          profile: {
            id: cleanId,
            full_name: cleanId,
            role: 'volunteer'
          }
        })
      }
    } catch (err) {
      notify(err?.message || '\u062d\u062f\u062b \u062e\u0637\u0623 \u0623\u062b\u0646\u0627\u0621 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644.', true)
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotPasswordClick = async () => {
    const cleanId = identifier.trim()
    if (cleanId.includes('@') && supabase && supabase.auth && typeof supabase.auth.resetPasswordForEmail === 'function') {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanId)
        if (error) {
          notify(error.message, true)
          return
        }
        notify('\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0631\u0627\u0628\u0637 \u0627\u0633\u062a\u0639\u0627\u062f\u0629 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0625\u0644\u0649 \u0628\u0631\u064a\u062f\u0643 \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a.', false)
        return
      } catch { /* ignored */ }
    }

    if (typeof onForgotPassword === 'function') {
      onForgotPassword(cleanId)
    } else {
      notify('\u0623\u062f\u062e\u0644 \u0628\u0631\u064a\u062f\u0643 \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a \u0623\u0648 \u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641 \u062b\u0645 \u0627\u0636\u063a\u0637 \u0646\u0633\u064a\u062a \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631\u0641 \u0644\u0625\u0631\u0633\u0627\u0644 \u0631\u0627\u0628\u0637 \u0627\u0644\u0627\u0633\u062a\u0639\u0627\u062f\u0629.', false)
    }
  }

  const openQuickSignup = (mode) => {
    setSignupMode(mode)
    setSignupEmail(identifier.includes('@') ? identifier.trim() : '')
    notify('')
  }

  const handleCreateAccount = async (e) => {
    e.preventDefault()
    const cleanName = fullName.trim()
    const cleanEmail = signupEmail.trim()
    const cleanAccNo = accreditationNumber.trim()
    const cleanRep = representativeName.trim()
    const cleanPhone = phone.trim()
    const cleanWilaya = wilaya.trim()
    const isAssoc = signupMode === 'association'

    if (!cleanName || cleanName.length < 2) {
      notify(
        isAssoc
          ? '\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0627\u0633\u0645 \u0627\u0644\u062c\u0645\u0639\u064a\u0629 \u0627\u0644\u062a\u0637\u0648\u0639\u064a\u0629.'
          : '\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644 \u0644\u0644\u0645\u062a\u0637\u0648\u0639.',
        true
      )
      return
    }

    if (isAssoc) {
      if (!cleanAccNo || cleanAccNo.length < 3) {
        notify('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0631\u0642\u0645 \u0627\u0644\u0627\u0639\u062a\u0645\u0627\u062f \u0623\u0648 \u0648\u0635\u0644 \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064a \u0644\u0644\u062c\u0645\u0639\u064a\u0629.', true)
        return
      }
      if (!cleanRep || cleanRep.length < 2) {
        notify('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0627\u0633\u0645 \u0631\u0626\u064a\u0633 \u0627\u0644\u062c\u0645\u0639\u064a\u0629 \u0623\u0648 \u0627\u0644\u0645\u0645\u062b\u0644 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064a.', true)
        return
      }
      if (!selectedActivityFields.length) {
        notify('\u064a\u0631\u062c\u0649 \u0627\u062e\u062a\u064a\u0627\u0631 \u0645\u062c\u0627\u0644 \u0646\u0634\u0627\u0637 \u0648\u0627\u062d\u062f \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0644\u0644\u062c\u0645\u0639\u064a\u0629.', true)
        return
      }
      if (!cleanWilaya) {
        notify('\u064a\u0631\u062c\u0649 \u062a\u062d\u062f\u064a\u062f \u0648\u0644\u0627\u064a\u0629 \u0645\u0642\u0631 \u0627\u0644\u062c\u0645\u0639\u064a\u0629.', true)
        return
      }
      if (!accreditationConfirmed) {
        notify('\u064a\u0631\u062c\u0649 \u062a\u0623\u0643\u064a\u062f \u0635\u062d\u0629 \u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0627\u0639\u062a\u0645\u0627\u062f \u0642\u0628\u0644 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0637\u0644\u0628.', true)
        return
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      notify('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0628\u0631\u064a\u062f \u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a \u0635\u062d\u064a\u062d.', true)
      return
    }
    if (!signupPassword || signupPassword.length < 6) {
      notify('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0645\u0646 6 \u0623\u062d\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644.', true)
      return
    }

    setSubmitting(true)
    notify('')
    const roleValue = isAssoc ? 'association' : 'volunteer'
    const metadataPayload = {
      full_name: cleanName,
      role: roleValue,
      wilaya: cleanWilaya,
      phone: cleanPhone,
      ...(isAssoc
        ? {
            accreditation_number: cleanAccNo,
            representative_name: cleanRep,
            activity_field: selectedActivityFields[0],
            activity_fields: selectedActivityFields,
            accreditation_status: 'pending_accreditation'
          }
        : {})
    }

    try {
      if (supabase && supabase.auth && typeof supabase.auth.signUp === 'function') {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: signupPassword,
          options: {
            data: metadataPayload
          }
        })
        if (error) {
          notify(error.message || '\u062a\u0639\u0630\u0631 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062d\u0633\u0627\u0628.', true)
          setSubmitting(false)
          return
        }
        if (typeof onLoginSuccess === 'function') {
          onLoginSuccess({
            session: data?.session || null,
            profile: {
              id: data?.user?.id || cleanEmail,
              email: cleanEmail,
              ...metadataPayload
            }
          })
        }
        setSubmitting(false)
        return
      }

      if (typeof onLoginSuccess === 'function') {
        onLoginSuccess({
          session: null,
          profile: {
            id: cleanEmail,
            email: cleanEmail,
            ...metadataPayload
          }
        })
      }
    } catch (err) {
      notify(err?.message || '\u062d\u062f\u062b \u062e\u0637\u0623 \u0623\u062b\u0646\u0627\u0621 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062d\u0633\u0627\u0628.', true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="dz-image-login-screen" className="dz-login-v2-shell" dir="rtl">
      <div className="dz-login-v2-top">
        <img
          src="/banner-dz1.jpg"
          alt="متطوع DZ - معاً نصنع أثراً إيجابياً"
          className="dz-login-v2-hero-photo"
        />


      </div>

      <div className="dz-login-v2-card">
        <div className="dz-login-v2-card-body">
          <div className="dz-login-v2-heading">
            <h2>
              {signupMode === 'association'
                ? '\u062a\u0633\u062c\u064a\u0644 \u0648\u0627\u0639\u062a\u0645\u0627\u062f \u062c\u0645\u0639\u064a\u0629 \u062a\u0637\u0648\u0639\u064a\u0629'
                : signupMode === 'volunteer'
                  ? '\u062a\u0633\u062c\u064a\u0644 \u062d\u0633\u0627\u0628 \u0645\u062a\u0637\u0648\u0639 \u062c\u062f\u064a\u062f'
                  : '\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644'}
            </h2>
            <p>
              {signupMode === 'association'
                ? '\u0623\u062f\u062e\u0644 \u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0627\u0639\u062a\u0645\u0627\u062f \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064a\u0629 \u0644\u062a\u0641\u0639\u064a\u0644 \u0645\u0644\u0641 \u0627\u0644\u062c\u0645\u0639\u064a\u0629 \u0639\u0644\u0649 \u0645\u0646\u0635\u0629 \u0645\u062a\u0637\u0648\u0639 DZ'
                : signupMode === 'volunteer'
                  ? '\u0623\u062f\u062e\u0644 \u0628\u064a\u0627\u0646\u0627\u062a\u0643 \u0644\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628\u0643 \u0641\u064a \u0645\u0646\u0635\u0629 \u0645\u062a\u0637\u0648\u0639 DZ'
                  : '\u0645\u0631\u062d\u0628\u0627\u064b \u0628\u0643 \u0641\u064a \u0645\u0646\u0635\u0629 \u0645\u062a\u0637\u0648\u0639 DZ'}
            </p>
          </div>

          {statusMessage ? (
            <div className={`dz-login-v2-toast ${isError ? 'is-error' : 'is-success'}`} role="status">
              {statusMessage}
            </div>
          ) : null}

          {signupMode ? (
            <form className="dz-login-v2-form" onSubmit={handleCreateAccount} noValidate>
              <div className="dz-login-v2-field-box">
                <span className="dz-login-v2-right-icon" aria-hidden="true">🏢</span>
                <input
                  type="text"
                  className="dz-login-v2-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={
                    signupMode === 'association'
                      ? '\u0627\u0633\u0645 \u0627\u0644\u062c\u0645\u0639\u064a\u0629 \u0627\u0644\u062a\u0637\u0648\u0639\u064a\u0629 \u0627\u0644\u0631\u0633\u0645\u064a'
                      : '\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644 \u0644\u0644\u0645\u062a\u0637\u0648\u0639'
                  }
                />
              </div>

              {signupMode === 'association' ? (
                <>
                  <div className="dz-login-v2-field-box">
                    <span className="dz-login-v2-right-icon" aria-hidden="true">📄</span>
                    <input
                      type="text"
                      className="dz-login-v2-input"
                      value={accreditationNumber}
                      onChange={(e) => setAccreditationNumber(e.target.value)}
                      placeholder={'\u0631\u0642\u0645 \u0627\u0644\u0627\u0639\u062a\u0645\u0627\u062f / \u0648\u0635\u0644 \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064a'}
                    />
                  </div>

                  <div className="dz-login-v2-field-box">
                    <span className="dz-login-v2-right-icon" aria-hidden="true">👤</span>
                    <input
                      type="text"
                      className="dz-login-v2-input"
                      value={representativeName}
                      onChange={(e) => setRepresentativeName(e.target.value)}
                      placeholder={'\u0627\u0633\u0645 \u0631\u0626\u064a\u0633 \u0627\u0644\u062c\u0645\u0639\u064a\u0629 \u0623\u0648 \u0627\u0644\u0645\u0645\u062b\u0644 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064a'}
                    />
                  </div>

                  <div
                    style={{
                      border: '1px solid #cbd5e1',
                      borderRadius: '14px',
                      padding: '10px 12px',
                      background: '#f8fafc',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '12.5px', color: '#0f2544' }}>
                        {'🏷️ \u0645\u062c\u0627\u0644\u0627\u062a \u0646\u0634\u0627\u0637 \u0627\u0644\u062c\u0645\u0639\u064a\u0629 (\u064a\u0645\u0643\u0646 \u0627\u062e\u062a\u064a\u0627\u0631 \u0623\u0643\u062b\u0631 \u0645\u0646 \u0645\u062c\u0627\u0644)'}
                      </strong>
                      <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#1b6b46' }}>
                        {selectedActivityFields.length + ' \u0645\u062e\u062a\u0627\u0631'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {DZ_ASSOCIATION_FIELDS.map((fieldLabel) => {
                        const active = selectedActivityFields.includes(fieldLabel)
                        return (
                          <button
                            key={fieldLabel}
                            type="button"
                            onClick={() => toggleActivityField(fieldLabel)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '999px',
                              border: active ? '1.5px solid #1b6b46' : '1px solid #cbd5e1',
                              background: active ? '#1b6b46' : '#ffffff',
                              color: active ? '#ffffff' : '#0f2544',
                              fontFamily: 'inherit',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            {(active ? '✓ ' : '+ ') + fieldLabel}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </>
              ) : null}

              <div className="dz-login-v2-field-box">
                <span className="dz-login-v2-right-icon" aria-hidden="true">📍</span>
                <input
                  type="text"
                  className="dz-login-v2-input"
                  value={wilaya}
                  onChange={(e) => setWilaya(e.target.value)}
                  placeholder={'\u0627\u0644\u0648\u0644\u0627\u064a\u0629 (\u0645\u062b\u0644\u0627\u064b: \u0627\u0644\u062c\u0632\u0627\u0626\u0631\u060c \u0623\u0648\u0644\u0627\u062f \u062c\u0644\u0627\u0644)'}
                />
              </div>

              <div className="dz-login-v2-field-box">
                <span className="dz-login-v2-right-icon" aria-hidden="true">📞</span>
                <input
                  type="tel"
                  className="dz-login-v2-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={'\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641 (\u0645\u062b\u0644\u0627\u064b: 0550000000)'}
                />
              </div>

              <div className="dz-login-v2-field-box">
                <span className="dz-login-v2-right-icon" aria-hidden="true">✉️</span>
                <input
                  type="email"
                  className="dz-login-v2-input"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder={
                    signupMode === 'association'
                      ? '\u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a \u0627\u0644\u0631\u0633\u0645\u064a \u0644\u0644\u062c\u0645\u0639\u064a\u0629'
                      : '\u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a'
                  }
                />
              </div>

              <div className="dz-login-v2-field-box">
                <span className="dz-login-v2-right-icon" aria-hidden="true">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="dz-login-v2-input has-left-eye"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder={'\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 (6 \u0623\u062d\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644)'}
                />
                <button
                  type="button"
                  className="dz-login-v2-left-eye"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={'\u0625\u0638\u0647\u0627\u0631 \u0623\u0648 \u0625\u062e\u0641\u0627\u0621 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>

              {signupMode === 'association' ? (
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                    fontSize: '12px',
                    color: '#0f2544',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={accreditationConfirmed}
                    onChange={(e) => setAccreditationConfirmed(e.target.checked)}
                    style={{ marginTop: '2px' }}
                  />
                  <span>
                    {'\u0623\u0642\u0631 \u0628\u0623\u0646 \u062c\u0645\u064a\u0639 \u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0627\u0639\u062a\u0645\u0627\u062f \u0648\u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0635\u062d\u064a\u062d\u0629 \u0648\u062a\u062d\u062a \u0645\u0633\u0624\u0648\u0644\u064a\u0629 \u0627\u0644\u062c\u0645\u0639\u064a\u0629 \u0644\u0645\u0631\u0627\u062c\u0639\u0629 \u0645\u0644\u0641 \u0627\u0644\u0627\u0639\u062a\u0645\u0627\u062f.'}
                  </span>
                </label>
              ) : null}

              <button type="submit" className="dz-login-v2-btn-emerald" disabled={submitting}>
                {submitting
                  ? '\u062c\u0627\u0631\u064a \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0637\u0644\u0628...'
                  : signupMode === 'association'
                    ? '\u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u062a\u0633\u062c\u064a\u0644 \u0648\u0627\u0639\u062a\u0645\u0627\u062f \u0627\u0644\u062c\u0645\u0639\u064a\u0629'
                    : '\u0625\u062a\u0645\u0627\u0645 \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0648\u0627\u0644\u062f\u062e\u0648\u0644'}
              </button>

              <button
                type="button"
                className="dz-login-v2-btn-outline-emerald"
                onClick={() => setSignupMode(null)}
              >
                {'\u0627\u0644\u0639\u0648\u062f\u0629 \u0625\u0644\u0649 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644'}
              </button>
            </form>
          ) : (
            <form className="dz-login-v2-form" onSubmit={handleVolunteerLogin} noValidate>
              <div className="dz-login-v2-field-box">
                <span className="dz-login-v2-right-icon" aria-hidden="true">✉️</span>
                <input
                  type="text"
                  className="dz-login-v2-input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={'\u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a \u0623\u0648 \u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641'}
                  autoComplete="username"
                />
              </div>

              <div className="dz-login-v2-field-box">
                <span className="dz-login-v2-right-icon" aria-hidden="true">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="dz-login-v2-input has-left-eye"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={'\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631'}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="dz-login-v2-left-eye"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? '\u0625\u062e\u0641\u0627\u0621 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631' : '\u0625\u0638\u0647\u0627\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>

              <div className="dz-login-v2-forgot-row">
                <button
                  type="button"
                  className="dz-login-v2-forgot-link"
                  onClick={handleForgotPasswordClick}
                >
                  {'\u0646\u0633\u064a\u062a \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631\u061f'}
                </button>
              </div>

              <button
                type="submit"
                className="dz-login-v2-btn-navy"
                disabled={submitting}
              >
                {submitting ? '\u062c\u0627\u0631\u064a \u0627\u0644\u062f\u062e\u0648\u0644...' : '\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644 \u0643\u0645\u062a\u0637\u0648\u0639'}
              </button>

              <button
                type="button"
                id="btn-new-volunteer-signup"
                className="dz-login-v2-btn-emerald"
                onClick={() => openQuickSignup('volunteer')}
              >
                {'\u062a\u0633\u062c\u064a\u0644 \u062d\u0633\u0627\u0628 \u062c\u062f\u064a\u062f \u0643\u0645\u062a\u0637\u0648\u0639'}
              </button>

              <button
                type="button"
                id="btn-new-association-signup"
                className="dz-login-v2-btn-outline-emerald"
                onClick={() => openQuickSignup('association')}
              >
                {'\u062a\u0633\u062c\u064a\u0644 \u0643\u062c\u0645\u0639\u064a\u0629'}
              </button>

              <div className="dz-login-v2-divider">
                <span />
                <em>{'\u0623\u0648'}</em>
                <span />
              </div>

              <div className="dz-login-v2-guest-row">
                <button
                  type="button"
                  className="dz-login-v2-guest-link"
                  onClick={() => onGuestEnter && onGuestEnter()}
                >
                  {'\u0627\u0644\u062f\u062e\u0648\u0644 \u0643\u0632\u0627\u0626\u0631 \u2190'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}


