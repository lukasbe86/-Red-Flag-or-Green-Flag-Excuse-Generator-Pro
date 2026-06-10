import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/api'

export default function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      if (mode === 'login') {
        const data = await authService.login(email, password)
        localStorage.setItem('access_token', data.access_token)
        window.dispatchEvent(new Event('auth-change'))
        navigate('/')
      } else {
        await authService.register(email, password)
        setSuccess('Registrierung erfolgreich! Du kannst dich jetzt einloggen.')
        setMode('login')
        setPassword('')
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Etwas ist schiefgelaufen.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '420px', margin: '0 auto', paddingTop: '3rem' }}>

      <div className="anim-0" style={{ marginBottom: '1.75rem' }}>
        <span style={{ display: 'inline-block', background: 'var(--red)', color: '#fff', fontSize: '0.7rem', fontWeight: 700, fontFamily: 'Space Mono, monospace', padding: '2px 10px', borderRadius: '4px', marginBottom: '10px' }}>
          ACCOUNT
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.25rem', color: 'var(--text)' }}>
          {mode === 'login' ? 'Willkommen zurück.' : 'Account erstellen.'}
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
          {mode === 'login'
            ? 'Logge dich ein, um deine Analysen zu speichern.'
            : 'Kostenlos registrieren — kein Bullshit.'}
        </p>
      </div>

      <div className="anim-1" style={{ display: 'flex', marginBottom: '1.75rem', background: 'var(--surface)', borderRadius: '10px', padding: '4px' }}>
        {['login', 'register'].map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); setError(''); setSuccess('') }}
            style={{
              flex: 1,
              padding: '0.5rem',
              border: 'none',
              borderRadius: '7px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 700,
              fontFamily: 'Syne, sans-serif',
              transition: 'all 0.2s',
              background: mode === m ? 'var(--border)' : 'transparent',
              color: mode === m ? 'var(--text)' : 'var(--muted)',
              boxShadow: mode === m ? '0 2px 8px rgba(0,0,0,0.3)' : 'none',
            }}
          >
            {m === 'login' ? 'Login' : 'Registrieren'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="anim-2">
          <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '0.4rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'Space Mono, monospace' }}>
            E-Mail
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="deine@email.de"
            className="input-field"
          />
        </div>

        <div className="anim-3">
          <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '0.4rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'Space Mono, monospace' }}>
            Passwort
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            className="input-field"
          />
        </div>

        {error && (
          <p className="anim-0" style={{ color: 'var(--red)', fontSize: '0.85rem', margin: 0 }}>{error}</p>
        )}
        {success && (
          <p className="anim-0" style={{ color: 'var(--green)', fontSize: '0.85rem', margin: 0 }}>{success}</p>
        )}

        <div className="anim-4">
          <button
            type="submit"
            disabled={loading}
            className={`btn-primary ${loading ? 'btn-loading' : 'btn-red'}`}
            style={{ marginTop: '0.5rem' }}
          >
            {loading ? 'Bitte warten…' : mode === 'login' ? 'Einloggen →' : 'Account erstellen →'}
          </button>
        </div>
      </form>
    </div>
  )
}
