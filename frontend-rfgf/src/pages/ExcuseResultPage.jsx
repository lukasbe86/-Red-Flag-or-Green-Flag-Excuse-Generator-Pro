import { useLocation, useNavigate } from 'react-router-dom'

const infoBox = (accent) => ({
  base: { background: '#111', border: `1px solid ${accent || '#1a1a1a'}`, borderLeft: `2px solid ${accent || '#1a1a1a'}`, borderRadius: '8px', padding: '1rem', marginBottom: '8px', cursor: 'default', transition: 'background 0.2s, border-left-color 0.2s' },
  enter: (e) => { e.currentTarget.style.background = accent ? (accent==='#FFD600'?'#111100':'#141414') : '#141414'; e.currentTarget.style.borderLeftColor = accent ? (accent==='#FFD600'?'#ffe033':'#666') : '#555' },
  leave: (e) => { e.currentTarget.style.background = '#111'; e.currentTarget.style.borderLeftColor = accent || '#1a1a1a' },
})

export default function ExcuseResultPage() {
  const { state } = useLocation()
  const navigate  = useNavigate()

  if (!state?.result) { navigate('/excuse'); return null }

  const { result } = state
  const yellow = infoBox('#FFD600')
  const plain  = infoBox(null)

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', paddingTop: '3rem' }}>

      <div style={{ marginBottom: '1.5rem' }}>
        <span style={{ display: 'inline-block', background: '#FFD600', color: '#000', fontSize: '0.7rem', fontWeight: 700, fontFamily: 'Space Mono, monospace', padding: '2px 8px', borderRadius: '4px', marginBottom: '8px' }}>EXCUSE</span>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: 0 }}>Hier ist sie.</h1>
      </div>

      {/* Entschuldigung */}
      <div style={yellow.base} onMouseEnter={yellow.enter} onMouseLeave={yellow.leave}>
        <div style={{ fontSize: '0.7rem', color: '#FFD600', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Entschuldigung</div>
        <p style={{ margin: 0, color: '#ccc', lineHeight: 1.6, fontSize: '1rem' }}>{result.excuse}</p>
      </div>

      {/* Aufrichtige Version */}
      <div style={plain.base} onMouseEnter={plain.enter} onMouseLeave={plain.leave}>
        <div style={{ fontSize: '0.7rem', color: '#444', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Aufrichtige Version</div>
        <p style={{ margin: 0, color: '#444', lineHeight: 1.6, fontStyle: 'italic' }}>"{result.apology}"</p>
      </div>

      {/* Tipp */}
      <div style={plain.base} onMouseEnter={plain.enter} onMouseLeave={plain.leave} style={{ ...plain.base, marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.7rem', color: '#444', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Space Mono, monospace', marginBottom: '6px' }}>Tipp</div>
        <p style={{ margin: 0, color: '#ccc', lineHeight: 1.6 }}>{result.tip}</p>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <button onClick={() => navigate('/excuse')}
          style={{ padding: '0.75rem 1.5rem', background: 'transparent', border: '1px solid #222', borderRadius: '8px', color: '#555', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem', transition: 'border-color 0.2s, color 0.2s, transform 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='#555'; e.currentTarget.style.color='#ccc'; e.currentTarget.style.transform='translateX(-3px)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='#222'; e.currentTarget.style.color='#555'; e.currentTarget.style.transform='' }}
          onMouseDown={e  => { e.currentTarget.style.transform='scale(0.98)' }}
          onMouseUp={e    => { e.currentTarget.style.transform='' }}
        >&larr; Neue Entschuldigung</button>

        <button onClick={() => navigate('/')}
          style={{ padding: '0.75rem 1.5rem', background: 'transparent', border: '1px solid #222', borderRadius: '8px', color: '#555', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem', transition: 'border-color 0.2s, color 0.2s, transform 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='#555'; e.currentTarget.style.color='#ccc'; e.currentTarget.style.transform='translateY(-1px)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='#222'; e.currentTarget.style.color='#555'; e.currentTarget.style.transform='' }}
          onMouseDown={e  => { e.currentTarget.style.transform='scale(0.98)' }}
          onMouseUp={e    => { e.currentTarget.style.transform='' }}
        >Situation checken</button>
      </div>
    </div>
  )
}
