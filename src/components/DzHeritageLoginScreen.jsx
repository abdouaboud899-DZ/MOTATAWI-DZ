import React, { useState } from 'react'

export default function DzHeritageLoginScreen({
  ar = true,
  onLoginSubmit,
  onAssociationClick,
  onGuestEnter,
  onForgotPassword
}) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [roleHint, setRoleHint] = useState('volunteer')

  const heroArtDataUrl =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#8cc8f8"/>
            <stop offset="65%" stop-color="#d7ecfc"/>
            <stop offset="100%" stop-color="#f7ebd2"/>
          </linearGradient>
        </defs>
        <rect width="800" height="320" fill="url(#sky)"/>
        <!-- مقام الشهيد -->
        <path d="M120 250 L155 75 L175 75 L152 250 Z" fill="#e8d6b0"/>
        <path d="M180 75 L200 75 L235 250 L203 250 Z" fill="#d9c398"/>
        <path d="M158 145 Q177 185 197 145 L190 250 L165 250 Z" fill="#c7ae7e"/>
        <!-- مئذنة وقبة -->
        <ellipse cx="295" cy="222" rx="48" ry="26" fill="#efe2c4" stroke="#cbb282"/>
        <rect x="372" y="102" width="38" height="148" fill="#efe2c4" stroke="#cbb282"/>
        <rect x="385" y="76" width="12" height="26" fill="#0b6b3a"/>
        <!-- نخيل -->
        <path d="M85 250 Q92 200 88 168" stroke="#7c532b" stroke-width="5" fill="none"/>
        <path d="M88 168 Q65 155 52 172 M88 168 Q112 154 124 170 M88 168 Q86 144 68 145" stroke="#1f7a3e" stroke-width="4" fill="none"/>
        <path d="M442 250 Q446 212 443 185" stroke="#7c532b" stroke-width="4" fill="none"/>
        <path d="M443 185 Q424 174 414 188 M443 185 Q462 174 472 187" stroke="#1f7a3e" stroke-width="3.5" fill="none"/>
        <!-- خريطة الجزائر وعلم -->
        <path d="M565 72 L645 64 L695 105 L715 168 L675 235 L615 268 L555 235 L525 178 L530 118 Z" fill="#e9dec7" stroke="#ffffff" stroke-width="4"/>
        <line x1="638" y1="115" x2="638" y2="54" stroke="#334155" stroke-width="3"/>
        <circle cx="662" cy="54" r="22" fill="#ffffff" stroke="#d21034" stroke-width="2"/>
        <path d="M664 42 A11 11 0 1 0 664 64 A8.5 8.5 0 1 1 664 42 Z" fill="#d21034"/>
        <!-- أرضية -->
        <path d="M0 245 Q400 225 800 245 L800 320 L0 320 Z" fill="#ffffff"/>
      </svg>`
    )

  const handleSubmit = (e, mode) => {
    e.preventDefault()
    setRoleHint(mode)
    if (typeof onLoginSubmit === 'function') {
      onLoginSubmit({ identifier: identifier.trim(), password, mode })
    }
  }

  return (
    <section
      id="dz-heritage-login-screen"
      dir={ar ? 'rtl' : 'ltr'}
      className="dz-login-shell"
      aria-label={ar ? 'واجهة تسجيل الدخول' : 'Login Screen'}
    >
      <div className="dz-login-card">
        <div className="dz-login-hero">
          <img
            src={heroArtDataUrl}
            alt={ar ? 'معالم الجزائر وخريطة الوطن' : 'Algeria Landmarks & Map'}
            className="dz-login-hero-img"
          />
          <div className="dz-login-brand-overlay">
            <div className="dz-login-logo-row">
              <span className="dz-login-logo-main">
                {ar ? 'متطوع DZ' : 'MOTATAWI DZ'}
              </span>
              <span className="dz-login-emblem" aria-hidden="true">🇩🇿</span>
            </div>
            <p className="dz-login-slogan">
              {ar ? '— معاً نصنع أثراً إيجابياً —' : '— Together We Make a Positive Impact —'}
            </p>
          </div>
        </div>

        <div className="dz-login-body">
          <h2 className="dz-login-title">
            {ar ? 'تسجيل الدخول' : 'Sign In'}
          </h2>
          <p className="dz-login-subtitle">
            {ar ? 'مرحباً بك في منصة متطوع DZ' : 'Welcome to Motatawi DZ Platform'}
          </p>

          <form onSubmit={(e) => handleSubmit(e, roleHint)} className="dz-login-form">
            <label className="dz-login-field">
              <span className="dz-login-icon" aria-hidden="true">✉</span>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={ar ? 'البريد الإلكتروني أو رقم الهاتف' : 'Email or Phone Number'}
                autoComplete="username"
              />
            </label>

            <label className="dz-login-field">
              <span className="dz-login-icon" aria-hidden="true">🔒</span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={ar ? 'كلمة المرور' : 'Password'}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="dz-login-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={ar ? 'إظهار أو إخفاء كلمة المرور' : 'Toggle Password Visibility'}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </label>

            <div className="dz-login-forgot-wrap">
              <button
                type="button"
                className="dz-login-link-btn"
                onClick={() => {
                  if (typeof onForgotPassword === 'function') {
                    onForgotPassword(identifier.trim())
                  }
                }}
              >
                {ar ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
              </button>
            </div>

            <button
              type="submit"
              className="dz-login-btn-primary"
              onClick={() => setRoleHint('volunteer')}
            >
              {ar ? 'تسجيل الدخول كمتطوع' : 'Sign In as Volunteer'}
            </button>

            <button
              type="button"
              className="dz-login-btn-outline"
              onClick={() => {
                setRoleHint('association')
                if (typeof onAssociationClick === 'function') {
                  onAssociationClick({ identifier: identifier.trim(), password })
                }
              }}
            >
              {ar ? 'تسجيل الجمعية' : 'Association Registration'}
            </button>

            <div className="dz-login-divider">
              <span>{ar ? 'أو' : 'OR'}</span>
            </div>

            <button
              type="button"
              className="dz-login-guest-btn"
              onClick={() => {
                if (typeof onGuestEnter === 'function') {
                  onGuestEnter()
                }
              }}
            >
              <span>{ar ? 'الدخول كزائر' : 'Continue as Guest'}</span>
              <span aria-hidden="true">←</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
