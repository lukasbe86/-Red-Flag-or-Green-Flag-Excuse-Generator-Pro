import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import ToneSelector from '../components/ui/ToneSelector'

export default function ResultPage() {
  const { state } = useLocation()
  const navigate  = useNavigate()

  const [showExcuse, setShowExcuse]   = useState(false)
  const [excuseTone, setExcuseTone]   = useState('direkt')
  const [excuseTarget, setExcuseTarget] = useState('partner')
  const [excuse, setExcuse]           = useState(null)
  const [loading, setLoading]         = useState(false)

  if (!state?.result) { navigate('/'); return null }

  const { result, situation } = state
  const isRed = result.flag === 'red'

  const TARGETS = [
    { value: 'partner', label: 'Partner/in' },
    { value: 'chef',    label: 'Chef/in' },
    { value: 'freunde', label: 'Freunde' },
    { value: 'eltern',  label: 'Eltern' },
  ]

  async function generateExcuse() {
    setLoading(true)
    try {
      const res = await axios.post('/api/excuse/', { situation, tone: excuseTone, target: excuseTarget })
      setExcuse(res.data)
    } catch {
      alert('Fehler beim Generieren. Nochmal versuchen.')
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
    <div style={{ maxWidth: '680px', margin: '0 auto', paddingTop: '3rem' }}>

      {/* Verdict */}
      <div style={{
        background: isRed ? '#FF1744' : '#00E676',
        borderRadius: '10px', padding: '1rem 1.25rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '8px', transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'default',
      }}
        onMouseEnter={e => { e.currentTarget.style.transform='scale(1.01)'; e.currentTarget.style.boxShadow=isRed?'0 4px 20px rgba(255,23,68,0.35)':'0 4px 16px rgba(0,230,118,0.3)' }}
        onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}
      >
        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: isRed ? '#fff' : '#000', fontFamily: 'Space Mono, monospace', letterSpacing: '0.05em' }}>
          {isRed ? 'RED FLAG' : 'GREEN FLAG'}
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: isRed ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.65)', fontFamily: 'Space Mono, monospace' }}>
          {result.score}<span style={{ fontSize: '1rem', opacity: 0.6 }}>/10</span>
        </div>
      </div>

      {/* Score dots */}
      <div style={{ display: 'flex', gap: '3px', marginBottom: '12px' }}>
        {[...Array(10)].map((_, i) => (
          <div key={i} style={{ height: '5px', borderRadius: '2px', flex: 1, background: i < result.score ? (isRed ? '#FF1744' : '#00E676') : '#1a1a1a' }} />
        ))}
      </div>

      {/* Reason */}
      <div style={{ background: '#111', border: '1px solid #1a1a1a', borderLeft: '2px solid #444', borderRadius: '8px', padding: '1rem', marginBottom: '8px', transition: 'background 0.2s', cursor: 'default' }}
        onMouseEnter={e => e.currentTarget.style.background='#141414'}
        onMouseLeave={e => e.currentTarget.style.background='#111'}
      >
        <div style={{ fontSize: '0.7rem', color: '#444', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Urteil</div>
        <p style={{ margin: 0, fontSize: '0.95rem', color: '#ccc', lineHeight: 1.6 }}>{result.reason}</p>
      </div>

      {/* Excuse section — nur bei Red Flag */}
      {isRed && !excuse && (
        <div style={{ marginTop: '1.5rem' }}>
          {!showExcuse ? (
            <button
              onClick={() => setShowExcuse(true)}
              style={{ width: '100%', padding: '1rem', background: '#0D0000', border: '1px solid #2a0008', borderRadius: '10px', cursor: 'pointer', textAlign: 'left', transition: 'border-color 0.2s, transform 0.2s', color: '#ccc', fontFamily: 'inherit' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='#FF1744'; e.currentTarget.style.transform='translateX(3px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='#2a0008'; e.currentTarget.style.transform='' }}
            >
              <div style={{ fontSize: '0.7rem', color: '#FF1744', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '3px' }}>
                Entschuldigung brauchen?
              </div>
              <div style={{ fontWeight: 700 }}>Lass die KI eine fuer dich schreiben &rarr;</div>
            </button>
          ) : (
            <div style={{ background: '#0D0000', border: '1px solid #FF1744', borderRadius: '10px', padding: '1.25rem', marginTop: '0.5rem' }}>
              <div style={{ fontSize: '0.7rem', color: '#FF1744', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '1rem' }}>
                Entschuldigung generieren
              </div>
              <div style={{ fontSize: '0.7rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>An wen?</div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {TARGETS.map(t => (
                  <button key={t.value} onClick={() => setExcuseTarget(t.value)}
                    style={chipStyle(excuseTarget === t.value)}
                    onMouseEnter={e => { if (excuseTarget !== t.value) e.currentTarget.style.transform='scale(1.08) rotate(-2deg)' }}
                    onMouseLeave={e => e.currentTarget.style.transform=''}
                  >{t.label}</button>
                ))}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Stil</div>
              <div style={{ marginBottom: '1rem' }}>
                <ToneSelector value={excuseTone} onChange={setExcuseTone} tones={['direkt','emotional','formell','humorvoll']} />
              </div>
              <button onClick={generateExcuse} disabled={loading} style={{ width: '100%', padding: '0.875rem', background: loading ? '#222' : '#FF1744', color: loading ? '#444' : '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, fontFamily: 'inherit', fontSize: '0.95rem', cursor: loading ? 'not-allowed' : 'pointer', transition: 'transform 0.15s, box-shadow 0.2s' }}
                onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 6px 20px rgba(255,23,68,0.35)' }}}
                onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}
              >
                {loading ? 'Generiere...' : 'Entschuldigung generieren →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Excuse result */}
      {excuse && (
        <div style={{ marginTop: '1.5rem' }}>
          <div style={{ background: '#111', border: '1px solid #FFD600', borderRadius: '8px', padding: '1rem', marginBottom: '8px' }}>
            <div style={{ fontSize: '0.7rem', color: '#FFD600', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Entschuldigung</div>
            <p style={{ margin: 0, color: '#ccc', lineHeight: 1.6 }}>{excuse.excuse}</p>
          </div>
          <div style={{ background: '#111', border: '1px solid #1a1a1a', borderRadius: '8px', padding: '1rem', marginBottom: '8px' }}>
            <div style={{ fontSize: '0.7rem', color: '#444', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Aufrichtige Version</div>
            <p style={{ margin: 0, color: '#444', lineHeight: 1.6, fontStyle: 'italic' }}>"{excuse.apology}"</p>
          </div>
          <div style={{ background: '#111', border: '1px solid #1a1a1a', borderRadius: '8px', padding: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '0.7rem', color: '#444', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Tipp</div>
            <p style={{ margin: 0, color: '#ccc', lineHeight: 1.6 }}>{excuse.tip}</p>
          </div>
        </div>
      )}

      <div style={{ marginTop: '1rem', display: 'flex', gap: '10px' }}>
        <button onClick={() => navigate('/')} style={{ padding: '0.75rem 1.5rem', background: 'transparent', border: '1px solid #222', borderRadius: '8px', color: '#555', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem', transition: 'border-color 0.2s, color 0.2s, transform 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='#555'; e.currentTarget.style.color='#ccc'; e.currentTarget.style.transform='translateX(-3px)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='#222'; e.currentTarget.style.color='#555'; e.currentTarget.style.transform='' }}
        >
          &larr; Neue Analyse
        </button>
      </div>
    </div>
  )
}
