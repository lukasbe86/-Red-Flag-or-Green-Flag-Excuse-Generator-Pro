import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { excuseService } from '../services/api'
import ToneSelector from '../components/ui/ToneSelector'
import { TARGETS, chipStyle } from '../utils/shared'

export default function ResultPage() {
  const { state } = useLocation()
  const navigate  = useNavigate()

  const [showExcuse, setShowExcuse]     = useState(false)
  const [excuseTone, setExcuseTone]     = useState('direkt')
  const [excuseTarget, setExcuseTarget] = useState('partner')
  const [excuse, setExcuse]             = useState(null)
  const [loading, setLoading]           = useState(false)

  if (!state?.result) { navigate('/'); return null }

  const { result, situation } = state
  const isRed  = result.flag === 'red'
  const color  = isRed ? 'var(--red)' : 'var(--green)'
  const glow   = isRed ? 'glowRed 2.5s ease-in-out infinite' : 'glowGreen 2.5s ease-in-out infinite'

  async function generateExcuse() {
    setLoading(true)
    try {
      const data = await excuseService.generate(situation, excuseTone, excuseTarget)
      setExcuse(data)
    } catch {
      alert('Fehler beim Generieren. Nochmal versuchen.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', paddingTop: '3rem' }}>

      {/* Verdict banner */}
      <div
        className="slide-down"
        style={{
          background: color,
          borderRadius: '12px',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px',
          animation: `slideDown 0.45s ease both, ${glow} 2.5s 0.5s ease-in-out infinite`,
          cursor: 'default',
        }}
      >
        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: isRed ? '#fff' : '#000', fontFamily: 'Space Mono, monospace', letterSpacing: '0.04em' }}>
          {isRed ? '🚩 RED FLAG' : '✅ GREEN FLAG'}
        </div>
        <div style={{ fontSize: '2.2rem', fontWeight: 800, color: isRed ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.7)', fontFamily: 'Space Mono, monospace' }}>
          {result.score}<span style={{ fontSize: '1rem', opacity: 0.6 }}>/10</span>
        </div>
      </div>

      {/* Score dots */}
      <div className="anim-1" style={{ display: 'flex', gap: '4px', marginBottom: '14px' }}>
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className={i < result.score ? 'score-dot-active' : ''}
            style={{
              height: '5px',
              borderRadius: '3px',
              flex: 1,
              background: i < result.score ? color : 'var(--surface)',
              animationDelay: `${i * 0.05}s`,
              transition: 'box-shadow 0.2s',
              boxShadow: i < result.score ? `0 0 6px ${color}` : 'none',
            }}
          />
        ))}
      </div>

      {/* Reason */}
      <div className="card anim-2" style={{ borderLeft: `2px solid ${color}33`, marginBottom: '8px' }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Urteil</div>
        <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>{result.reason}</p>
      </div>

      {/* Excuse section */}
      {isRed && !excuse && (
        <div className="anim-3" style={{ marginTop: '1.5rem' }}>
          {!showExcuse ? (
            <button
              onClick={() => setShowExcuse(true)}
              style={{
                width: '100%',
                padding: '1rem 1.25rem',
                background: 'rgba(255,45,85,0.06)',
                border: '1px solid rgba(255,45,85,0.2)',
                borderRadius: '12px',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'border-color 0.2s, transform 0.2s, box-shadow 0.2s, background 0.2s',
                color: 'var(--text)',
                fontFamily: 'inherit',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--red)'
                e.currentTarget.style.transform = 'translateX(4px)'
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(255,45,85,0.15)'
                e.currentTarget.style.background = 'rgba(255,45,85,0.1)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(255,45,85,0.2)'
                e.currentTarget.style.transform = ''
                e.currentTarget.style.boxShadow = ''
                e.currentTarget.style.background = 'rgba(255,45,85,0.06)'
              }}
            >
              <div style={{ fontSize: '0.7rem', color: 'var(--red)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '3px' }}>
                Entschuldigung brauchen?
              </div>
              <div style={{ fontWeight: 700 }}>Lass die KI eine für dich schreiben →</div>
            </button>
          ) : (
            <div
              className="scale-in"
              style={{ background: 'rgba(255,45,85,0.06)', border: '1px solid rgba(255,45,85,0.3)', borderRadius: '12px', padding: '1.25rem' }}
            >
              <div style={{ fontSize: '0.7rem', color: 'var(--red)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '1rem' }}>
                Entschuldigung generieren
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Space Mono, monospace', marginBottom: '8px' }}>An wen?</div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {TARGETS.map(t => (
                  <button key={t.value} onClick={() => setExcuseTarget(t.value)}
                    style={chipStyle(excuseTarget === t.value)}
                    onMouseEnter={e => { if (excuseTarget !== t.value) e.currentTarget.style.transform='scale(1.08) rotate(-2deg)' }}
                    onMouseLeave={e => e.currentTarget.style.transform=''}
                  >{t.label}</button>
                ))}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Space Mono, monospace', marginBottom: '8px' }}>Stil</div>
              <div style={{ marginBottom: '1rem' }}>
                <ToneSelector value={excuseTone} onChange={setExcuseTone} tones={['direkt','emotional','formell','humorvoll']} />
              </div>
              <button
                onClick={generateExcuse}
                disabled={loading}
                className={`btn-primary ${loading ? 'btn-loading' : 'btn-red'}`}
              >
                {loading ? 'Generiere…' : 'Entschuldigung generieren →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Excuse result */}
      {excuse && (
        <div className="anim-0" style={{ marginTop: '1.5rem' }}>
          <div className="card anim-1" style={{ borderLeft: '2px solid var(--yellow)', animation: 'fadeInUp 0.5s 0.05s ease both' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--yellow)', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Entschuldigung</div>
            <p style={{ margin: 0, lineHeight: 1.7 }}>{excuse.excuse}</p>
          </div>
          <div className="card" style={{ animation: 'fadeInUp 0.5s 0.1s ease both' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Aufrichtige Version</div>
            <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.7, fontStyle: 'italic' }}>"{excuse.apology}"</p>
          </div>
          <div className="card" style={{ marginBottom: '1.5rem', animation: 'fadeInUp 0.5s 0.15s ease both' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Tipp</div>
            <p style={{ margin: 0, lineHeight: 1.7 }}>{excuse.tip}</p>
          </div>
        </div>
      )}

      <div className="anim-4" style={{ marginTop: '1.25rem' }}>
        <button
          onClick={() => navigate('/')}
          style={{ padding: '0.75rem 1.5rem', background: 'transparent', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem', transition: 'border-color 0.2s, color 0.2s, transform 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='#444'; e.currentTarget.style.color='var(--text)'; e.currentTarget.style.transform='translateX(-3px)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--muted)'; e.currentTarget.style.transform='' }}
        >
          ← Neue Analyse
        </button>
      </div>
    </div>
  )
}
