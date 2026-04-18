import { useEffect, useRef } from 'react'
import { addXP, updateStreak, recordTaskCompleted, checkAndUnlockAchievements } from '../store'

const MESSAGES = ['¡Lo lograste!', '¡Eso es!', '¡Tremendo!', '¡Genial!', '¡Brutal!', '¡Vamos!']
const COLORS = ['#534AB7', '#D4537E', '#1D9E75', '#EF9F27', '#EEEDFE', '#FBEAF0']

function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern)
}

export default function Celebration({ task, result, onHome, onNext }) {
  const msgRef = useRef(MESSAGES[Math.floor(Math.random() * MESSAGES.length)])
  const confettiRef = useRef([])

  const stepsCompleted = result?.steps?.filter(s => s.done).length || 0
  const xpEarned = 80 + stepsCompleted * 10

  useEffect(() => {
    vibrate([100, 50, 100])
    addXP(xpEarned)
    updateStreak()
    recordTaskCompleted(!!task.reward, result?.minutesFocused || 0)
    checkAndUnlockAchievements()
    spawnConfetti()
  }, [])

  function spawnConfetti() {
    const container = document.getElementById('confetti-container')
    if (!container) return
    for (let i = 0; i < 48; i++) {
      const el = document.createElement('div')
      el.className = 'confetti-piece'
      el.style.left = Math.random() * 100 + 'vw'
      el.style.top = '-10px'
      el.style.background = COLORS[Math.floor(Math.random() * COLORS.length)]
      el.style.width = (Math.random() * 6 + 6) + 'px'
      el.style.height = (Math.random() * 6 + 6) + 'px'
      el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px'
      el.style.animationDuration = (Math.random() * 2 + 2) + 's'
      el.style.animationDelay = (Math.random() * 0.8) + 's'
      container.appendChild(el)
      confettiRef.current.push(el)
    }
    setTimeout(() => {
      confettiRef.current.forEach(el => el.remove())
      confettiRef.current = []
    }, 4000)
  }

  return (
    <div className="page-enter" style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      alignItems: 'center', padding: '40px 24px 40px',
      background: '#FAF9FD',
    }}>
      <div id="confetti-container" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 99 }}/>

      {/* Trophy */}
      <TrophySVG />

      <h1 style={{ fontSize: 32, fontWeight: 500, color: '#2C2C2A', marginTop: 20, marginBottom: 6, textAlign: 'center' }}>
        {msgRef.current}
      </h1>
      <p style={{ fontSize: 16, color: '#888780', marginBottom: 32, textAlign: 'center' }}>{task.name}</p>

      {/* XP card */}
      <div style={{
        background: '#EEEDFE', borderRadius: 20, padding: '16px 24px',
        border: '1px solid #534AB7', width: '100%', textAlign: 'center', marginBottom: 16,
      }}>
        <p style={{ fontSize: 13, color: '#3C3489', marginBottom: 4 }}>XP ganados</p>
        <p style={{ fontSize: 34, fontWeight: 500, color: '#534AB7' }}>+{xpEarned}</p>
        {stepsCompleted > 0 && (
          <p style={{ fontSize: 12, color: '#888780', marginTop: 4 }}>
            80 base + {stepsCompleted} × 10 por micro-pasos
          </p>
        )}
      </div>

      {/* Reward */}
      {task.reward && (
        <div style={{
          background: '#FBEAF0', borderRadius: 20, padding: '16px 24px',
          border: '1.5px solid #D4537E', width: '100%', marginBottom: 32,
        }}>
          <p style={{ fontSize: 12, color: '#72243E', fontWeight: 500, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tu premio</p>
          <p style={{ fontSize: 18, fontWeight: 500, color: '#D4537E', textAlign: 'center' }}>🎁 {task.reward}</p>
        </div>
      )}

      {!task.reward && <div style={{ flex: 1 }}/>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', marginTop: 'auto' }}>
        <button onClick={onHome} style={{
          width: '100%', padding: '14px', borderRadius: 20,
          background: '#534AB7', color: '#fff', border: 'none',
          fontSize: 15, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
        }}>Volver al inicio</button>
        {onNext && (
          <button onClick={onNext} style={{
            width: '100%', padding: '14px', borderRadius: 20,
            background: 'transparent', color: '#534AB7',
            border: '1.5px solid #534AB7',
            fontSize: 15, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
          }}>Siguiente tarea →</button>
        )}
      </div>
    </div>
  )
}

function TrophySVG() {
  return (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="40" r="38" fill="#FAEEDA" stroke="#EF9F27" strokeWidth="1"/>
      <path d="M28 20h24v18a12 12 0 01-24 0V20z" fill="#EF9F27"/>
      <path d="M28 28H20a4 4 0 000 8c2 3 5 4 8 4M52 28h8a4 4 0 010 8c-2 3-5 4-8 4" stroke="#EF9F27" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M34 50v6M46 50v6M30 56h20" stroke="#EF9F27" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M34 32l2.5 5 5.5.8-4 3.9.95 5.3L40 45l-4.95 2.6.95-5.3-4-3.9 5.5-.8L34 32z" fill="#FAF9FD" opacity="0.8"/>
    </svg>
  )
}
