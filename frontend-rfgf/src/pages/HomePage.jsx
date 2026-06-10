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
    const wordCount = situation.trim().split(/\s+/).filter(w => w.length > 0).length
    if (wordCount < 5) {
      setError('Bitte beschreibe die Situation mit mindestens 5 Wörtern.')
      return
    }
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

      {/* Header */}
      <div className="anim-0" style={{ marginBottom: '1.75rem' }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.15em', fontFamily: 'Space Mono, monospace', marginBottom: '8px' }}>
          Situation check
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: '0.5rem' }}>
          <span style={{ color: 'var(--red)' }}>Red flag</span>
          <span style={{ color: 'var(--muted)' }}> oder</span><br />
          <span style={{ color: 'var(--green)' }}>green flag?</span>
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>
          Beschreib was passiert ist. Kein Roman — kurz reicht.
        </p>
      </div>

      {/* Textarea */}
      <div className="anim-1">
        <textarea
          value={situation}
          onChange={e => setSituation(e.target.value)}
          maxLength={1000}
          rows={5}
          placeholder="z.B. Er hat mein Handy ohne zu fragen durchsucht und meinte das wäre normal..."
          className="textarea-field"
        />
        <div style={{ color: situation.length > 800 ? 'var(--red)' : 'var(--muted)', fontSize: '0.75rem', textAlign: 'right', marginTop: '0.3rem', marginBottom: '1.25rem', fontFamily: 'Space Mono, monospace', transition: 'color 0.2s' }}>
          {situation.length}/1000
        </div>
      </div>

      {/* Tone selector */}
      <div className="anim-2" style={{ marginBottom: '1.75rem' }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '10px' }}>
          Wie soll die Antwort klingen?
        </div>
        <ToneSelector value={tone} onChange={setTone} tones={['direkt','emotional','formell','humorvoll']} containerRef={containerRef} />
      </div>

      {/* Error */}
      {error && (
        <p className="anim-0" style={{ color: 'var(--red)', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>
      )}

      {/* Submit */}
      <div className="anim-3">
        <button
          onClick={handleSubmit}
          disabled={loading || !situation.trim()}
          className={`btn-primary ${loading ? 'btn-loading' : situation.trim() ? 'btn-red' : ''}`}
          style={!situation.trim() && !loading ? { background: 'var(--surface)', color: 'var(--muted)' } : {}}
        >
          {loading ? 'Analysiere…' : 'Jetzt checken →'}
        </button>
      </div>
    </div>
  )
}
