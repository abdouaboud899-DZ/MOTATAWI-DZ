
import { useState } from 'react'
import './LoginScreen.css'

export default function LoginScreen({
  onLogin,
  onAssociationRegister,
  onForgotPassword,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور.')
      return
    }

    try {
      setLoading(true)
      await onLogin({
        email: email.trim(),
        password,
      })
    } catch (err) {
      setError(err?.message || 'تعذر تسجيل الدخول. حاول مجدداً.')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    setError('')

    if (!email.trim()) {
      setError('أدخل بريدك الإلكتروني أولاً لاستعادة كلمة المرور.')
      return
    }

    try {
      await onForgotPassword(email.trim())
    } catch (err) {
      setError(err?.message || 'تعذر إرسال رابط استعادة كلمة المرور.')
    }
  }

  return (
    <main className="dz-login-page" dir="rtl">
      <section className="dz-login-shell">

        <div className="dz-login-decoration dz-login-decoration-top">
          ✦ ❖ ✦
        </div>

        <div className="dz-login-brand">
          <div className="dz-login-logo">
            <span className="dz-logo-star">✦</span>
            <span className="dz-logo-center">و</span>
          </div>

          <h1>متطوع DZ</h1>
          <p className="dz-login-subtitle">
            منصة التطوع والعمل الجمعوي في الجزائر
          </p>
        </div>

        <div className="dz-login-heading">
          <h2>مرحباً بعودتك</h2>
          <p>سجّل الدخول لمتابعة نشاطك ومبادراتك التطوعية</p>
        </div>

        <form className="dz-login-form" onSubmit={handleSubmit}>
          <label htmlFor="dz-login-email">
            البريد الإلكتروني
          </label>

          <input
            id="dz-login-email"
            type="email"
            autoComplete="email"
            placeholder="example@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="dz-login-password">
            كلمة المرور
          </label>

          <div className="dz-password-wrapper">
            <input
              id="dz-login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="أدخل كلمة المرور"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button
              type="button"
              className="dz-password-toggle"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
            >
              {showPassword ? 'إخفاء' : 'إظهار'}
            </button>
          </div>

          <button
            type="button"
            className="dz-forgot-password"
            onClick={handleForgotPassword}
          >
            نسيت كلمة المرور؟
          </button>

          {error && (
            <div className="dz-login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="dz-login-submit"
            disabled={loading}
          >
            {loading ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول'}
          </button>
        </form>

        <div className="dz-login-divider">
          <span>أو</span>
        </div>

        <button
          type="button"
          className="dz-association-register"
          onClick={onAssociationRegister}
        >
          التسجيل كجمعية
        </button>

        <div className="dz-login-footer">
          <p>
            منصة وطنية تجمع المتطوعين والجمعيات
          </p>
          <strong>الجزائر — معاً نصنع الأثر</strong>
        </div>

        <div className="dz-login-decoration dz-login-decoration-bottom">
          ✦ ❖ ✦
        </div>

      </section>
    </main>
  )
}
