import { useState, useCallback } from 'react'

const TONE_CONFIG = {
  direkt: {
    label: 'Direkt',
    particles: ['→', '⚡', '→', '!', '→', '⚡'],
    color: '#ffffff',
    activeStyle: { background: '#fff', color: '#000', borderColor: '#fff', boxShadow: '0 0 16px rgba(255,255,255,0.2)' },
    idleStyle:   { background: 'transparent', color: '#fff', borderColor: '#fff' },
  },
  emotional: {
    label: 'Emotional',
    particles: ['♥', '♡', '♥', '♡', '♥', '♡'],
    color: '#FF6B9D',
    activeStyle: { background: '#FF6B9D', color: '#fff', borderColor: '#FF6B9D', boxShadow: '0 0 16px rgba(255,107,157,0.35)' },
    idleStyle:   { background: 'transparent', color: '#FF6B9D', borderColor: '#FF6B9D' },
  },
  formell: {
    label: 'Formell',
    particles: ['✓', '§', '■', '✓', '§', '✓'],
    color: '#4FC3F7',
    activeStyle: { background: '#4FC3F7', color: '#000', borderColor: '#4FC3F7', boxShadow: '0 0 16px rgba(79,195,247,0.3)' },
    idleStyle:   { background: 'transparent', color: '#4FC3F7', borderColor: '#4FC3F7' },
  },
  humorvoll: {
    label: 'Mit Humor',
    particles: ['★', '✦', '★', '✦', '★', '✦'],
    color: '#FFD600',
    shake: true,
    activeStyle: { background: '#FFD600', color: '#000', borderColor: '#FFD600', boxShadow: '0 0 16px rgba(255,214,0,0.3)' },
    idleStyle:   { background: 'transparent', color: '#FFD600', borderColor: '#FFD600' },
  },
}

function spawnParticles(particles, color, originX, originY) {
  for (let i = 0; i < 10; i++) {
    setTimeout(() => {
      const el = document.createElement('div')
      el.textContent = particles[Math.floor(Math.random() * particles.length)]
      el.style.cssText = `
        position: fixed;
        pointer-events: none;
        user-select: none;
        z-index: 9999;
        font-size: ${14 + Math.random() * 10}px;
        color: ${color};
        left: ${originX}px;
        top: ${originY}px;
        animation: rfgf-float 0.9s ease-out forwards;
      `
      const angle  = (Math.random() * 260 - 130) * (Math.PI / 180)
      const dist   = 60 + Math.random() * 80
      const tx     = Math.cos(angle) * dist
      const ty     = Math.sin(angle) * dist - 20
      const rot    = Math.random() * 120 - 60

      if (!document.getElementById('rfgf-particle-style')) {
        const style = document.createElement('style')
        style.id = 'rfgf-particle-style'
        style.textContent = `
          @keyframes rfgf-float {
            0%   { opacity: 1; transform: translate(0,0) scale(1) rotate(0deg); }
            100% { opacity: 0; transform: translate(${tx}px,${ty}px) scale(0.4) rotate(${rot}deg); }
          }
        `
        document.head.appendChild(style)
      }

      // Individual keyframe per particle
      const uid = Math.random().toString(36).slice(2)
      const kfStyle = document.createElement('style')
      kfStyle.textContent = `
        @keyframes rfgf-float-${uid} {
          0%   { opacity: 1; transform: translate(0,0) scale(1) rotate(0deg); }
          100% { opacity: 0; transform: translate(${tx}px,${ty}px) scale(0.4) rotate(${rot}deg); }
        }
      `
      document.head.appendChild(kfStyle)
      el.style.animation = `rfgf-float-${uid} 0.9s ease-out forwards`

      document.body.appendChild(el)
      setTimeout(() => { el.remove(); kfStyle.remove() }, 950)
    }, i * 45)
  }
}

function shakeElement(el) {
  const keyframes = [
    { transform: 'translate(0,0)' },
    { transform: 'translate(-3px,1px)' },
    { transform: 'translate(3px,-1px)' },
    { transform: 'translate(-2px,2px)' },
    { transform: 'translate(2px,-2px)' },
    { transform: 'translate(0,0)' },
  ]
  el.animate(keyframes, { duration: 350, easing: 'ease' })
}

export default function ToneSelector({ value, onChange, tones, containerRef }) {
  const availableTones = tones || Object.keys(TONE_CONFIG)

  const handleClick = useCallback((tone, e) => {
    if (tone === value) return
    const cfg = TONE_CONFIG[tone]
    const rect = e.currentTarget.getBoundingClientRect()
    spawnParticles(cfg.particles, cfg.color, rect.left + rect.width / 2, rect.top + rect.height / 2)
    if (cfg.shake && containerRef?.current) shakeElement(containerRef.current)
    onChange(tone)
  }, [value, onChange, containerRef])

  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      {availableTones.map(tone => {
        const cfg = TONE_CONFIG[tone]
        const isActive = value === tone
        return (
          <button
            key={tone}
            onClick={e => handleClick(tone, e)}
            style={{
              padding: '6px 16px',
              borderRadius: '999px',
              border: '1.5px solid',
              fontSize: '12px',
              fontWeight: 600,
              fontFamily: 'inherit',
              cursor: 'pointer',
              transition: 'transform 0.15s, box-shadow 0.2s',
              ...(isActive ? cfg.activeStyle : cfg.idleStyle),
            }}
            onMouseEnter={e => { if (!isActive) e.currentTarget.style.transform = 'scale(1.08) rotate(-2deg)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
            onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.94)' }}
            onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
          >
            {cfg.label}
          </button>
        )
      })}
    </div>
  )
}
