import { useState, useEffect } from 'react'
import { getUser } from '../store'

const DURATIONS = [10, 15, 20, 25, 30]

export default function TaskModal({ task, onSave, onClose }) {
  const user = getUser()
  const [name, setName] = useState(task?.name || '')
  const [steps, setSteps] = useState(task?.steps || [])
  const [reward, setReward] = useState(task?.reward || '')
  const [duration, setDuration] = useState(task?.duration || 25)
  const [newStep, setNewStep] = useState('')

  function addStep() {
    if (!newStep.trim() || steps.length >= 5) return
    setSteps([...steps, { id: crypto.randomUUID(), text: newStep.trim(), done: false }])
    setNewStep('')
  }

  function removeStep(id) {
    setSteps(steps.filter(s => s.id !== id))
  }

  function handleSave() {
    if (!name.trim()) return
    onSave({ name: name.trim(), steps, reward, duration })
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(44,44,42,0.4)',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      zIndex: 200, padding: '0',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: '#FAF9FD', borderRadius: '20px 20px 0 0',
        width: '100%', maxWidth: 430, padding: '24px 20px 40px',
        maxHeight: '90dvh', overflowY: 'auto',
      }} className="page-enter">
        {/* Handle */}
        <div style={{ width: 36, height: 4, background: '#D3D1C7', borderRadius: 2, margin: '0 auto 20px' }}/>

        <h2 style={{ fontSize: 18, fontWeight: 500, color: '#2C2C2A', marginBottom: 20 }}>
          {task ? 'Editar tarea' : 'Nueva tarea'}
        </h2>

        {/* Name */}
        <label style={labelStyle}>Nombre de la tarea</label>
        <input
          autoFocus
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="¿Qué vas a hacer?"
          style={inputStyle}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
        />

        {/* Duration */}
        <label style={labelStyle}>Duración estimada</label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {DURATIONS.map(d => (
            <button key={d} onClick={() => setDuration(d)} style={{
              padding: '6px 14px', borderRadius: 20,
              border: duration === d ? '1.5px solid #534AB7' : '1px solid #D3D1C7',
              background: duration === d ? '#EEEDFE' : 'transparent',
              color: duration === d ? '#3C3489' : '#888780',
              fontSize: 13, fontFamily: 'inherit', cursor: 'pointer', fontWeight: duration === d ? 500 : 400,
            }}>{d} min</button>
          ))}
        </div>

        {/* Micro-steps */}
        <label style={labelStyle}>Micro-pasos <span style={{ color: '#888780', fontWeight: 400 }}>(opcional, máx. 5)</span></label>
        {steps.map((s, i) => (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ color: '#888780', fontSize: 13, minWidth: 16 }}>{i + 1}.</span>
            <span style={{ flex: 1, fontSize: 14, color: '#2C2C2A' }}>{s.text}</span>
            <button onClick={() => removeStep(s.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888780', fontSize: 16, padding: 4 }}>×</button>
          </div>
        ))}
        {steps.length < 5 && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <input
              value={newStep}
              onChange={e => setNewStep(e.target.value)}
              placeholder="Agregar paso..."
              style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
              onKeyDown={e => e.key === 'Enter' && addStep()}
            />
            <button onClick={addStep} style={{
              padding: '0 16px', borderRadius: 12, border: '1px solid #D3D1C7',
              background: '#EEEDFE', color: '#534AB7', fontSize: 20, cursor: 'pointer',
              fontFamily: 'inherit',
            }}>+</button>
          </div>
        )}
        {steps.length >= 5 && <div style={{ height: 20 }}/>}

        {/* Reward */}
        {user.rewards.length > 0 && (
          <>
            <label style={labelStyle}>Premio <span style={{ color: '#888780', fontWeight: 400 }}>(opcional)</span></label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
              <button onClick={() => setReward('')} style={{
                padding: '6px 14px', borderRadius: 20,
                border: !reward ? '1.5px solid #D4537E' : '1px solid #D3D1C7',
                background: !reward ? '#FBEAF0' : 'transparent',
                color: !reward ? '#72243E' : '#888780',
                fontSize: 13, fontFamily: 'inherit', cursor: 'pointer',
              }}>Sin premio</button>
              {user.rewards.map(r => (
                <button key={r} onClick={() => setReward(r === reward ? '' : r)} style={{
                  padding: '6px 14px', borderRadius: 20,
                  border: reward === r ? '1.5px solid #D4537E' : '1px solid #D3D1C7',
                  background: reward === r ? '#FBEAF0' : 'transparent',
                  color: reward === r ? '#72243E' : '#888780',
                  fontSize: 13, fontFamily: 'inherit', cursor: 'pointer', fontWeight: reward === r ? 500 : 400,
                }}>{r}</button>
              ))}
            </div>
          </>
        )}

        {/* Save */}
        <button onClick={handleSave} disabled={!name.trim()} style={{
          width: '100%', padding: '14px', borderRadius: 20,
          background: name.trim() ? '#534AB7' : '#D3D1C7',
          color: '#fff', border: 'none', fontSize: 15, fontWeight: 500,
          cursor: name.trim() ? 'pointer' : 'not-allowed', fontFamily: 'inherit',
        }}>Guardar tarea</button>
      </div>
    </div>
  )
}

const labelStyle = {
  display: 'block', fontSize: 13, fontWeight: 500, color: '#888780',
  marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px',
}

const inputStyle = {
  width: '100%', padding: '12px 14px', borderRadius: 12,
  border: '1px solid #D3D1C7', background: '#fff',
  fontSize: 15, fontFamily: 'inherit', color: '#2C2C2A',
  marginBottom: 20, outline: 'none',
}
