import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import ToneSelector from '../components/ui/ToneSelector'

const TARGETS = [
  { value: 'partner', label: 'Partner/in' },
  { value: 'chef',    label: 'Chef/in' },
  { value: 'freunde', label: 'Freunde' },
  { value: 'eltern',  label: 'Eltern' },
]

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
    setLoading(true); setError(null)
    try {
      const res = await axios.post('/api/excuse/', { situation, tone, target })
      navigate('/excuse/result', { state: { result: res.data, situation, tone, target } })
    } catch {
      setError('Generierung fehlgeschlagen. Nochmal versuchen.')
    } finally {
      setLoading(false)
    }
  }

  const chipStyle = (active) => ({
    padding: '5px 14px', borderRadius: '999px', fontSize: '0.8rem',
    fontFamily: 'inherit', fontWeight: active ? 700 : 400,
    border: '1.5px solid', cursor: 'pointer',
    background: active ? '#00E676' : 'transparent',
    borderColor: active ? '#00E676' : '#222',
    color: active ? '#000' : '#444',
    transition: 'transform 0.15s',
  })

  return (
    <div ref={containerRef} style={{ maxWidth: '680px', margin: '0 auto', paddingTop: '3rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <span style={{ display: 'inline-block', background: '#FFD600', color: '#000', fontSize: '0.7rem', fontWeight: 700, fontFamily: 'Space Mono, monospace', padding: '2px 8px', borderRadius: '4px', marginBottom: '8px' }}>
          EXCUSE
        </span>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '0.4rem', color: '#fff' }}>
          Was hast du<br />diesmal angestellt?
        </h1>
        <p style={{ color: '#555', fontSize: '0.95rem' }}>
          Keine Ausreden — wir schreiben sie fuer dich.
        </p>
      </div>

      <textarea
        value={situation}
        onChange={e => setSituation(e.target.value)}
        maxLength={1000} rows={5}
        placeholder="z.B. Hab das Treffen vergessen, Handy war lautlos und ich hab einfach... geschlafen."
        style={{ width: '100%', background: '#111', border: '1px solid #222', borderRadius: '8px', padding: '1rem', color: '#ccc', fontSize: '1rem', fontFamily: 'inherit', resize: 'vertical', outline: 'none', transition: 'border-color 0.2s' }}
        onFocus={e => e.target.style.borderColor='#444'}
        onBlur={e  => e.target.style.borderColor='#222'}
      />
      <div style={{ color: '#333', fontSize: '0.75rem', textAlign: 'right', marginTop: '0.25rem', marginBottom: '1.25rem', fontFamily: 'Space Mono, monospace' }}>
        {situation.length}/1000
      </div>

      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ fontSize: '0.7rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '8px' }}>An wen?</div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {TARGETS.map(t => (
            <button key={t.value} onClick={() => setTarget(t.value)} style={chipStyle(target === t.value)}
              onMouseEnter={e => { if (target !== t.value) e.currentTarget.style.transform='scale(1.08) rotate(-2deg)' }}
              onMouseLeave={e => e.currentTarget.style.transform=''}
            >{t.label}</button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.7rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '8px' }}>Stil</div>
        <ToneSelector value={tone} onChange={setTone} tones={['direkt','emotional','formell','humorvoll']} containerRef={containerRef} />
      </div>

      {error && <p style={{ color: '#FF1744', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>}

      <button onClick={handleSubmit} disabled={loading || !situation.trim()} style={{ width: '100%', padding: '1rem', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 700, fontFamily: 'inherit', background: situation.trim() ? '#FFD600' : '#222', color: situation.trim() ? '#000' : '#444', cursor: situation.trim() && !loading ? 'pointer' : 'not-allowed', opacity: loading ? 0.7 : 1, transition: 'transform 0.15s, box-shadow 0.2s' }}
        onMouseEnter={e => { if (situation.trim()) { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 6px 20px rgba(255,214,0,0.3)' }}}
        onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}
      >
        {loading ? 'Generiere...' : 'Entschuldigung generieren →'}
      </button>
    </div>
  )
}
