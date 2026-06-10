import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { excuseService } from '../services/api'
import ToneSelector from '../components/ui/ToneSelector'
import { TARGETS, chipStyle } from '../utils/shared'

export default function ExcusePage() {
  const [situation, setSituation] = useState('')
  const [tone, setTone]           = useState('direkt')
  const [target, setTarget]       = useState('partner')
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)
  const containerRef              = useRef(null)
  const navigate                  = useNavigate()

  async function handleSubmit() {
    if (!situation.trim()) return
    const wordCount = situation.trim().split(/\s+/).filter(w => w.length > 0).length
    if (wordCount < 5) {
      setError('Bitte beschreibe die Situation mit mindestens 5 Wörtern.')
      return
    }
    setLoading(true); setError(null)
    try {
      const result = await excuseService.generate(situation, tone, target)
      navigate('/excuse/result', { state: { result, situation, tone, target } })
    } catch {
      setError('Generierung fehlgeschlagen. Nochmal versuchen.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div ref={containerRef} style={{ maxWidth: '680px', margin: '0 auto', paddingTop: '3rem' }}>

      <div className="anim-0" style={{ marginBottom: '1.75rem' }}>
        <span style={{ display: 'inline-block', background: 'var(--yellow)', color: '#000', fontSize: '0.7rem', fontWeight: 700, fontFamily: 'Space Mono, monospace', padding: '2px 10px', borderRadius: '4px', marginBottom: '10px' }}>
          EXCUSE
        </span>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: '0.5rem', color: 'var(--text)' }}>
          Was hast du<br />diesmal angestellt?
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>
          Keine Ausreden — wir schreiben sie für dich.
        </p>
      </div>

      <div className="anim-1">
        <textarea
          value={situation}
          onChange={e => setSituation(e.target.value)}
          maxLength={1000}
          rows={5}
          placeholder="z.B. Hab das Treffen vergessen, Handy war lautlos und ich hab einfach... geschlafen."
          className="textarea-field input-field-yellow"
        />
        <div style={{ color: situation.length > 800 ? 'var(--yellow)' : 'var(--muted)', fontSize: '0.75rem', textAlign: 'right', marginTop: '0.3rem', marginBottom: '1.25rem', fontFamily: 'Space Mono, monospace', transition: 'color 0.2s' }}>
          {situation.length}/1000
        </div>
      </div>

      <div className="anim-2" style={{ marginBottom: '1.25rem' }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '10px' }}>An wen?</div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {TARGETS.map(t => (
            <button key={t.value} onClick={() => setTarget(t.value)} style={chipStyle(target === t.value)}
              onMouseEnter={e => { if (target !== t.value) e.currentTarget.style.transform='scale(1.08) rotate(-2deg)' }}
              onMouseLeave={e => e.currentTarget.style.transform=''}
            >{t.label}</button>
          ))}
        </div>
      </div>

      <div className="anim-3" style={{ marginBottom: '1.75rem' }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '10px' }}>Stil</div>
        <ToneSelector value={tone} onChange={setTone} tones={['direkt','emotional','formell','humorvoll']} containerRef={containerRef} />
      </div>

      {error && <p className="anim-0" style={{ color: 'var(--red)', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>}

      <div className="anim-4">
        <button
          onClick={handleSubmit}
          disabled={loading || !situation.trim()}
          className={`btn-primary ${loading ? 'btn-loading' : situation.trim() ? 'btn-yellow' : ''}`}
          style={!situation.trim() && !loading ? { background: 'var(--surface)', color: 'var(--muted)' } : {}}
        >
          {loading ? 'Generiere…' : 'Entschuldigung generieren →'}
        </button>
      </div>
    </div>
  )
}
