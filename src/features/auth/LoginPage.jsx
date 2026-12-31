import { useState } from 'react'
import { api } from '../../lib/api'
import { Icon } from '../../components/Icon'

export function LoginPage({ onSignIn, sessionMessage = '' }) {
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(sessionMessage)
  const [loading, setLoading] = useState(false)

  const change = ({ target }) => {
    setForm((prev) => ({ ...prev, [target.name]: target.value }))
    setErrors((prev) => ({ ...prev, [target.name]: '' }))
    setServerError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const next = {}
    if (!form.identifier.trim()) next.identifier = 'Enter your work email or username.'
    if (!form.password) next.password = 'Enter your password.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    setServerError('')
    try {
      const res = await api.post(
        '/auth/login',
        { email: form.identifier.trim(), password: form.password },
        { skipAuthHandler: true }
      )
      onSignIn(res.data.user)
    } catch (err) {
      setServerError(err.message || 'Sign in failed. Verify your credentials and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page" id="top">
      <header className="auth-header">
        <strong>Divisional Hospital, Belihuloya</strong>
        <span>OPD Management System</span>
      </header>

      <main className="auth-main">
        <article className="auth-card">
          <h1>Staff sign in</h1>
          <p className="auth-card__sub">Sign in with your assigned hospital account.</p>

          {serverError && (
            <div className="notice notice--error" role="alert">
              <Icon name="alertTriangle" size={15} />
              <span>{serverError}</span>
            </div>
          )}

          <form noValidate onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
            <div className="field">
              <label className="field__label" htmlFor="identifier">Work email or username</label>
              <input
                className="input"
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                placeholder="name@opd.local"
                value={form.identifier}
                onChange={change}
                aria-invalid={Boolean(errors.identifier)}
              />
              {errors.identifier && <span className="field__error">{errors.identifier}</span>}
            </div>

            <div className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <label className="field__label" htmlFor="password">Password</label>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Reset via DMO Admin</span>
              </div>
              <div className="password-wrap">
                <input
                  className="input"
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={change}
                  aria-invalid={Boolean(errors.password)}
                />
                <button
                  type="button"
                  className="password-wrap__toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={16} />
                </button>
              </div>
              {errors.password && <span className="field__error">{errors.password}</span>}
            </div>

            <button className="btn btn--primary" style={{ width: '100%', height: 38, marginTop: 4 }} type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="auth-card__footer">
            Authorized hospital staff only. Access and clinical actions are recorded in the system audit log.
          </div>
        </article>
      </main>
    </div>
  )
}
