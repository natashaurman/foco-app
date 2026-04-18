import { useState } from 'react'
import { saveUser, markOnboarded } from '../store'
import Buddy from '../components/Buddy'

const DEFAULT_REWARDS = [
  'Renovar el mate', 'Tomarse un café', '10 min de redes',
  'Algo rico para comer', 'Descanso de 15 min', 'Leer algo', 'Salir a caminar',
]

export default function Onboarding({ onDone }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [selected, setSelected] = useState([])
  const [custom, setCustom] = useState('')

  function toggleReward(r) {
    setSelected(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r])
  }

  function addCustom() {
    const v = custom.trim()
    if (!v || selected.includes(v)) return
    setSelected(prev => [...prev, v])
    setCustom('')
  }

  function finish() {
    saveUser({ name: name.trim() || 'vos', rewards: selected, xp: 0, level: 1, streak: 0, lastActiveDate: null })
    markOnboarded()
    onDone()
  }

  return (
    <div className="page-enter" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '0 24px' }}>
      {/* Progress dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, paddingTop: 56, marginBottom: 40 }}>
        {[0,1,2].map(i => (
          <div key={i} style={{
            width: i === step ? 24 : 8, height: 8, borderRadius: 4,
            background: i <= step ? '#534AB7' : '#D3D1C7',
            transition: 'all 300ms ease',
          }}/>
        ))}
      </div>

      {step === 0 && (
        <div className="page-enter" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <Buddy mood="happy" size={90} />
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 500, color: '#2C2C2A', lineHeight: 1.3, marginBottom: 12 }}>
            Hola, ¿cómo te llamás?
          </h1>
          <p style={{ color: '#888780', fontSize: 15, marginBottom: 32 }}>
            Voy a ser tu compañero de foco. Juntos vamos a ir de a poco.
          </p>
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Tu nombre..."
            onKeyDown={e => e.key === 'Enter' && name.trim() && setStep(1)}
            style={{
              width: '100%', padding: '14px 16px', borderRadius: 14,
              border: '1.5px solid #D3D1C7', fontSize: 16, fontFamily: 'inherit',
              color: '#2C2C2A', background: '#fff', marginBottom: 'auto', outline: 'none',
            }}
          />
          <div style={{ height: 32 }}/>
          <button
            onClick={() => setStep(1)}
            disabled={!name.trim()}
            style={btnStyle(!name.trim())}
          >Seguir →</button>
          <div style={{ height: 40 }}/>
        </div>
      )}

      {step === 1 && (
        <div className="page-enter" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h1 style={{ fontSize: 24, fontWeight: 500, color: '#2C2C2A', lineHeight: 1.3, marginBottom: 8 }}>
            ¿Qué te da ganas de seguir?
          </h1>
          <p style={{ color: '#888780', fontSize: 14, marginBottom: 24 }}>
            Elegí algunos premios para asignarte cuando completes tareas. Es totalmente opcional.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
            {DEFAULT_REWARDS.map(r => (
              <button key={r} onClick={() => toggleReward(r)} style={{
                padding: '8px 16px', borderRadius: 20, fontSize: 14, fontFamily: 'inherit',
                cursor: 'pointer', transition: 'all 150ms',
                border: selected.includes(r) ? '1.5px solid #D4537E' : '1px solid #D3D1C7',
                background: selected.includes(r) ? '#FBEAF0' : '#fff',
                color: selected.includes(r) ? '#72243E' : '#2C2C2A',
                fontWeight: selected.includes(r) ? 500 : 400,
              }}>{r}</button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 'auto' }}>
            <input
              value={custom}
              onChange={e => setCustom(e.target.value)}
              placeholder="Otro premio..."
              onKeyDown={e => e.key === 'Enter' && addCustom()}
              style={{
                flex: 1, padding: '11px 14px', borderRadius: 12,
                border: '1px solid #D3D1C7', fontSize: 14, fontFamily: 'inherit',
                color: '#2C2C2A', background: '#fff', outline: 'none',
              }}
            />
            <button onClick={addCustom} style={{
              padding: '0 18px', borderRadius: 12, border: '1px solid #D3D1C7',
              background: '#EEEDFE', color: '#534AB7', fontSize: 20, cursor: 'pointer',
            }}>+</button>
          </div>

          {selected.filter(r => !DEFAULT_REWARDS.includes(r)).length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              {selected.filter(r => !DEFAULT_REWARDS.includes(r)).map(r => (
                <span key={r} style={{
                  padding: '6px 12px', borderRadius: 20, fontSize: 13,
                  background: '#FBEAF0', color: '#72243E', border: '1px solid #D4537E',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  {r}
                  <button onClick={() => toggleReward(r)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#D4537E', fontSize: 14, padding: 0, lineHeight: 1 }}>×</button>
                </span>
              ))}
            </div>
          )}

          <div style={{ height: 24 }}/>
          <button onClick={() => setStep(2)} style={btnStyle(false)}>Seguir →</button>
          <div style={{ height: 40 }}/>
        </div>
      )}

      {step === 2 && (
        <div className="page-enter" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ marginBottom: 24 }}>
            <Buddy mood="veryhappy" size={100} />
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 500, color: '#2C2C2A', marginBottom: 16 }}>
            ¡Todo listo, {name.trim() || 'vos'}!
          </h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%', marginBottom: 'auto' }}>
            <InfoCard icon="✨" title="Tu buddy" desc="Estoy acá para acompañarte. Voy a estar presente en cada sesión de foco." />
            <InfoCard icon="🎯" title="Sistema de XP" desc="+80 XP por tarea completa, +10 XP por cada micro-paso. Subí de nivel y desbloqueá logros." />
            <InfoCard icon="🔥" title="Racha diaria" desc="Completar al menos 1 tarea por día mantiene tu racha. ¡Cada día suma!" />
            {selected.length > 0 && (
              <InfoCard icon="🎁" title="Tus premios" desc={`Podés asignarte "${selected[0]}" y más al completar tareas.`} />
            )}
          </div>

          <div style={{ height: 24 }}/>
          <button onClick={finish} style={btnStyle(false)}>¡Empezar!</button>
          <div style={{ height: 40 }}/>
        </div>
      )}
    </div>
  )
}

function InfoCard({ icon, title, desc }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 16, padding: '14px 16px',
      border: '1px solid #D3D1C7', display: 'flex', gap: 12, textAlign: 'left',
    }}>
      <span style={{ fontSize: 20 }}>{icon}</span>
      <div>
        <div style={{ fontWeight: 500, fontSize: 14, color: '#2C2C2A', marginBottom: 2 }}>{title}</div>
        <div style={{ fontSize: 13, color: '#888780', lineHeight: 1.5 }}>{desc}</div>
      </div>
    </div>
  )
}

function btnStyle(disabled) {
  return {
    width: '100%', padding: '14px', borderRadius: 20,
    background: disabled ? '#D3D1C7' : '#534AB7',
    color: '#fff', border: 'none', fontSize: 16, fontWeight: 500,
    cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
  }
}
