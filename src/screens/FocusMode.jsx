import { useState, useEffect, useRef } from 'react'
import Buddy from '../components/Buddy'

const MESSAGES = [
  'Estoy acá con vos',
  'Vas muy bien',
  'Un paso a la vez',
  'Lo estás haciendo genial',
  'De a poco se llega lejos',
  'Respirá y seguí',
]

function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern)
}

export default function FocusMode({ task, onComplete, onBack }) {
  const totalSeconds = (task.duration || 25) * 60
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)
  const [paused, setPaused] = useState(false)
  const [steps, setSteps] = useState(task.steps?.map(s => ({ ...s })) || [])
  const [msgIdx, setMsgIdx] = useState(0)
  const intervalRef = useRef(null)
  const msgRef = useRef(null)

  useEffect(() => {
    if (!paused && secondsLeft > 0) {
      intervalRef.current = setInterval(() => setSecondsLeft(s => s - 1), 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [paused, secondsLeft])

  useEffect(() => {
    msgRef.current = setInterval(() => {
      setMsgIdx(i => (i + 1) % MESSAGES.length)
    }, 120000)
    return () => clearInterval(msgRef.current)
  }, [])

  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60
  const progress = secondsLeft / totalSeconds

  const SIZE = 200
  const R = 88
  const CIRC = 2 * Math.PI * R
  const dash = progress * CIRC

  function toggleStep(id) {
    setSteps(prev => {
      const updated = prev.map(s => s.id === id ? { ...s, done: !s.done } : s)
      const wasUnchecked = prev.find(s => s.id === id && !s.done)
      if (wasUnchecked) vibrate([40, 30, 40])
      return updated
    })
  }

  function handleComplete() {
    clearInterval(intervalRef.current)
    clearInterval(msgRef.current)
    const elapsed = Math.ceil((totalSeconds - secondsLeft) / 60)
    onComplete({ steps, minutesFocused: elapsed })
  }

  return (
    <div className="page-enter" style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      background: '#FAF9FD', padding: '0 24px 24px',
    }}>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '16px 0 12px' }}>
        <button onClick={onBack} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: '#888780', fontSize: 22, padding: '4px 8px 4px 0',
        }}>←</button>
        <p style={{ fontSize: 15, fontWeight: 500, color: '#2C2C2A', flex: 1, textAlign: 'center', paddingRight: 32 }}
          className="truncate">{task.name}</p>
      </div>

      {/* Buddy + message */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginBottom: 24 }}>
        <Buddy mood="happy" size={64} />
        <p style={{
          fontSize: 14, color: '#534AB7', background: '#EEEDFE',
          padding: '6px 16px', borderRadius: 20, fontWeight: 500,
          transition: 'opacity 300ms',
        }}>{MESSAGES[msgIdx]}</p>
      </div>

      {/* Timer */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <circle cx={SIZE/2} cy={SIZE/2} r={R} fill="#EEEDFE" stroke="#D3D1C7" strokeWidth="1"/>
          <circle
            cx={SIZE/2} cy={SIZE/2} r={R}
            fill="none"
            stroke={secondsLeft === 0 ? '#1D9E75' : '#534AB7'}
            strokeWidth="8"
            strokeDasharray={`${dash} ${CIRC}`}
            strokeDashoffset="0"
            strokeLinecap="round"
            transform={`rotate(-90 ${SIZE/2} ${SIZE/2})`}
            className="timer-ring"
          />
          <text x={SIZE/2} y={SIZE/2 + 6} textAnchor="middle" fontSize="28" fontWeight="500"
            fill="#2C2C2A" fontFamily="Inter, sans-serif">
            {String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
          </text>
          {paused && (
            <text x={SIZE/2} y={SIZE/2 + 24} textAnchor="middle" fontSize="11"
              fill="#888780" fontFamily="Inter, sans-serif">pausado</text>
          )}
        </svg>
      </div>

      {/* Steps */}
      {steps.length > 0 && (
        <div style={{
          background: '#fff', borderRadius: 16, border: '1px solid #D3D1C7',
          padding: '14px 16px', marginBottom: 24, flex: 1, overflowY: 'auto',
        }}>
          <p style={{ fontSize: 12, fontWeight: 500, color: '#888780', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Micro-pasos
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {steps.map(s => (
              <button key={s.id} onClick={() => toggleStep(s.id)} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left',
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: 5, flexShrink: 0,
                  border: s.done ? '1.5px solid #1D9E75' : '1.5px solid #D3D1C7',
                  background: s.done ? '#E1F5EE' : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {s.done && <svg width="11" height="9" viewBox="0 0 12 10" fill="none">
                    <path d="M1 5l3.5 3.5L11 1" stroke="#1D9E75" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>}
                </div>
                <span style={{
                  fontSize: 14, color: s.done ? '#888780' : '#2C2C2A',
                  textDecoration: s.done ? 'line-through' : 'none',
                  fontFamily: 'inherit',
                }}>{s.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {steps.length === 0 && <div style={{ flex: 1 }}/>}

      {/* Controls */}
      <div style={{ display: 'flex', gap: 12 }}>
        <button onClick={() => setPaused(p => !p)} style={{
          flex: 1, padding: '13px', borderRadius: 20,
          border: '1.5px solid #534AB7', background: 'transparent',
          color: '#534AB7', fontSize: 15, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
        }}>{paused ? '▶ Continuar' : '⏸ Pausar'}</button>
        <button onClick={handleComplete} style={{
          flex: 1, padding: '13px', borderRadius: 20,
          background: '#534AB7', border: 'none',
          color: '#fff', fontSize: 15, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
        }}>✓ Terminar</button>
      </div>
    </div>
  )
}
