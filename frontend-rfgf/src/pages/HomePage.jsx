import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyzeService } from '../services/api'
import ToneSelector from '../components/ui/ToneSelector'

export default function HomePage() {
  const [situation, setSituation] = useState('')
  const [tone, setTone]           = useState('direkt')
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)
  const containerRef              = useRef(null)
  const navigate                  = useNavigate()

  async function handleSubmit() {
    if (!situation.trim()) return
    setLoading(true); setError(null)
    try {
      const result = await analyzeService.analyze(situation, tone)
      navigate('/result', { state: { result, situation, tone } })
    } catch {
      setError('Analyse fehlgeschlagen. Nochmal versuchen.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div ref={containerRef} style={{ maxWidth: '680px', margin: '0 auto', paddingTop: '3rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.7rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.15em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>
          Situation check
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '0.4rem' }}>
          <span style={{ color: '#FF1744' }}>Red flag</span>
          <span style={{ color: '#555' }}> oder</span><br />
          <span style={{ color: '#00E676' }}>green flag?</span>
        </h1>
        <p style={{ color: '#555', fontSize: '0.95rem' }}>
          Beschreib was passiert ist. Kein Roman — kurz reicht.
        </p>
      </div>

      <textarea
        value={situation}
        onChange={e => setSituation(e.target.value)}
        maxLength={1000} rows={5}
        placeholder="z.B. Er hat mein Handy ohne zu fragen durchsucht und meinte das waere normal..."
        style={{ width: '100%', background: '#111', border: '1px solid #222', borderRadius: '8px', padding: '1rem', color: '#ccc', fontSize: '1rem', fontFamily: 'inherit', resize: 'vertical', outline: 'none', transition: 'border-color 0.2s' }}
        onFocus={e => e.target.style.borderColor='#444'}
        onBlur={e  => e.target.style.borderColor='#222'}
      />
      <div style={{ color: '#333', fontSize: '0.75rem', textAlign: 'right', marginTop: '0.25rem', marginBottom: '1.25rem', fontFamily: 'Space Mono, monospace' }}>
        {situation.length}/1000
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.7rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '8px' }}>
          Wie soll die Antwort klingen?
        </div>
        <ToneSelector value={tone} onChange={setTone} tones={['direkt','emotional','formell','humorvoll']} containerRef={containerRef} />
      </div>

      {error && <p style={{ color: '#FF1744', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={loading || !situation.trim()}
        style={{ width: '100%', padding: '1rem', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 700, fontFamily: 'inherit', background: situation.trim() ? '#FF1744' : '#222', color: situation.trim() ? '#fff' : '#444', cursor: situation.trim() && !loading ? 'pointer' : 'not-allowed', opacity: loading ? 0.7 : 1, position: 'relative', overflow: 'hidden', transition: 'transform 0.15s, box-shadow 0.2s' }}
        onMouseEnter={e => { if (situation.trim()) { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 6px 20px rgba(255,23,68,0.35)' }}}
        onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}
        onMouseDown={e  => { e.currentTarget.style.transform='scale(0.98)' }}
        onMouseUp={e    => { e.currentTarget.style.transform='' }}
      >
        {loading ? 'Analysiere...' : 'Jetzt checken →'}
      </button>
    </div>
  )
}
