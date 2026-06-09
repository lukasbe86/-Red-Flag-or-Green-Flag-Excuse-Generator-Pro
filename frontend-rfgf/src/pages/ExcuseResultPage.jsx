import { useLocation, useNavigate } from 'react-router-dom'

export default function ExcuseResultPage() {
  const { state } = useLocation()
  const navigate  = useNavigate()

  if (!state?.result) { navigate('/excuse'); return null }

  const { result } = state

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', paddingTop: '3rem' }}>

      <div className="anim-0" style={{ marginBottom: '1.75rem' }}>
        <span style={{ display: 'inline-block', background: 'var(--yellow)', color: '#000', fontSize: '0.7rem', fontWeight: 700, fontFamily: 'Space Mono, monospace', padding: '2px 10px', borderRadius: '4px', marginBottom: '10px' }}>
          EXCUSE
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text)', marginBottom: 0 }}>Hier ist sie.</h1>
      </div>

      {/* Entschuldigung */}
      <div className="card card-accent-yellow anim-1">
        <div style={{ fontSize: '0.7rem', color: 'var(--yellow)', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Entschuldigung</div>
        <p style={{ margin: 0, lineHeight: 1.7, fontSize: '1rem' }}>{result.excuse}</p>
      </div>

      {/* Aufrichtige Version */}
      <div className="card anim-2">
        <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Aufrichtige Version</div>
        <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.7, fontStyle: 'italic' }}>"{result.apology}"</p>
      </div>

      {/* Tipp */}
      <div className="card anim-3" style={{ marginBottom: '1.75rem' }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Tipp</div>
        <p style={{ margin: 0, lineHeight: 1.7 }}>{result.tip}</p>
      </div>

      <div className="anim-4" style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => navigate('/excuse')}
          style={{ padding: '0.75rem 1.5rem', background: 'transparent', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem', transition: 'border-color 0.2s, color 0.2s, transform 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='#444'; e.currentTarget.style.color='var(--text)'; e.currentTarget.style.transform='translateX(-3px)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--muted)'; e.currentTarget.style.transform='' }}
        >← Neue Entschuldigung</button>

        <button
          onClick={() => navigate('/')}
          style={{ padding: '0.75rem 1.5rem', background: 'transparent', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem', transition: 'border-color 0.2s, color 0.2s, transform 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='#444'; e.currentTarget.style.color='var(--text)'; e.currentTarget.style.transform='translateY(-2px)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--muted)'; e.currentTarget.style.transform='' }}
        >Situation checken</button>
      </div>
    </div>
  )
}
