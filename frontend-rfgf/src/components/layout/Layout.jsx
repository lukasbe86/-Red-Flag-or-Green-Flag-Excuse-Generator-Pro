import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

export default function Layout({ children }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('access_token'))

  useEffect(() => {
    const onAuthChange = () => setIsLoggedIn(!!localStorage.getItem('access_token'))
    window.addEventListener('auth-change', onAuthChange)
    return () => window.removeEventListener('auth-change', onAuthChange)
  }, [])

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem('access_token'))
  }, [pathname])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    setIsLoggedIn(false)
    navigate('/')
  }

  const navLink = (to, label, activeColor = '#fff') => {
    const isActive = to === '/' ? pathname === '/' : pathname.startsWith(to)
    return (
      <Link to={to} style={{ textDecoration: 'none' }}>
        <span
          style={{
            fontSize: '0.85rem',
            color: isActive ? activeColor : '#444',
            borderBottom: isActive ? `1px solid ${activeColor}` : '1px solid transparent',
            paddingBottom: '2px',
            transition: 'color 0.2s, border-color 0.2s',
            cursor: 'pointer',
            display: 'inline-block',
          }}
          onMouseEnter={e => { if (!isActive) { e.currentTarget.style.color = '#aaa'; e.currentTarget.style.borderBottomColor = '#333' }}}
          onMouseLeave={e => { if (!isActive) { e.currentTarget.style.color = '#444'; e.currentTarget.style.borderBottomColor = 'transparent' }}}
        >
          {label}
        </span>
      </Link>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="glass-nav" style={{ padding: '0.875rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <span
            style={{ fontWeight: 800, fontSize: '1.1rem', color: '#fff', fontFamily: 'Space Mono, monospace', letterSpacing: '-0.02em', transition: 'opacity 0.2s', cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            RF/GF
          </span>
        </Link>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          {navLink('/', 'Situation checken', '#fff')}
          {navLink('/excuse', 'Entschuldigung', '#FFD600')}
          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              style={{
                background: 'none',
                border: '1px solid #333',
                borderRadius: '6px',
                color: '#666',
                fontSize: '0.8rem',
                fontFamily: 'Syne, sans-serif',
                padding: '0.25rem 0.75rem',
                cursor: 'pointer',
                transition: 'border-color 0.2s, color 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--red)'; e.currentTarget.style.color = 'var(--red)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#333'; e.currentTarget.style.color = '#666' }}
            >
              Logout
            </button>
          ) : (
            navLink('/login', 'Login', '#fff')
          )}
        </div>
      </nav>
      <main style={{ flex: 1, padding: '2rem' }}>
        {children}
      </main>
    </div>
  )
}
