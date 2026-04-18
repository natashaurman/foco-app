import { useState, useEffect } from 'react'
import { getUser, getTodayTasks, addTask, updateTask, deleteTask, xpForLevel, xpForNextLevel } from '../store'
import Buddy from '../components/Buddy'
import TaskModal from '../components/TaskModal'

export default function Home({ onStartFocus }) {
  const [user, setUser] = useState(getUser)
  const [tasks, setTasks] = useState(getTodayTasks)
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  function refresh() {
    setUser(getUser())
    setTasks(getTodayTasks())
  }

  useEffect(() => { refresh() }, [])

  const done = tasks.filter(t => t.done).length
  const total = tasks.length
  const mood = total === 0 ? 'neutral' : done === total && total > 0 ? 'veryhappy' : done > 0 ? 'happy' : 'neutral'

  const level = user.level
  const xpMin = xpForLevel(level)
  const xpMax = xpForNextLevel(level)
  const xpProgress = xpMax > xpMin ? Math.min(((user.xp - xpMin) / (xpMax - xpMin)) * 100, 100) : 100

  function handleSave(data) {
    const today = new Date().toISOString().slice(0, 10)
    if (editingTask) {
      const updated = updateTask(editingTask.id, data)
      setTasks(updated.filter(t => t.date === today))
    } else {
      const updated = addTask({ ...data, date: today })
      setTasks(updated.filter(t => t.date === today))
    }
    setShowModal(false)
    setEditingTask(null)
  }

  function toggleDone(task) {
    const updated = updateTask(task.id, { done: !task.done })
    const today = new Date().toISOString().slice(0, 10)
    setTasks(updated.filter(t => t.date === today))
  }

  function handleDelete(id) {
    const updated = deleteTask(id)
    const today = new Date().toISOString().slice(0, 10)
    setTasks(updated.filter(t => t.date === today))
  }

  return (
    <div className="scroll-area" style={{ padding: '0 0 20px' }}>
      {/* Header */}
      <div style={{ padding: '20px 20px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
          <div>
            <p style={{ fontSize: 13, color: '#888780', marginBottom: 2 }}>Hola,</p>
            <h1 style={{ fontSize: 22, fontWeight: 500, color: '#2C2C2A' }}>{user.name} 👋</h1>
          </div>
          {user.streak > 0 && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: '#FAEEDA', border: '1px solid #EF9F27',
              borderRadius: 20, padding: '6px 12px',
            }}>
              <span style={{ fontSize: 15 }}>🔥</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#7A4F00' }}>{user.streak} días</span>
            </div>
          )}
        </div>

        {/* XP Bar */}
        <div style={{
          background: '#fff', borderRadius: 14, padding: '12px 14px',
          border: '1px solid #D3D1C7', marginTop: 14, marginBottom: 20,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: '#888780' }}>Nivel {level}</span>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#534AB7' }}>{user.xp} XP</span>
          </div>
          <div style={{ height: 7, background: '#EEEDFE', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 4, background: '#534AB7',
              width: `${xpProgress}%`, transition: 'width 600ms ease',
            }}/>
          </div>
          <div style={{ fontSize: 11, color: '#888780', marginTop: 5, textAlign: 'right' }}>
            {xpMax - user.xp > 0 ? `${xpMax - user.xp} XP para nivel ${level + 1}` : '¡Nivel máximo!'}
          </div>
        </div>
      </div>

      {/* Buddy */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 20px 24px' }}>
        <Buddy mood={mood} size={72} />
        <p style={{ fontSize: 13, color: '#888780', marginTop: 8 }}>
          {mood === 'neutral' && '¡Empecemos el día!'}
          {mood === 'happy' && `¡Vas muy bien! ${done} de ${total} listas`}
          {mood === 'veryhappy' && '¡Completaste todo! ¡Genial!'}
        </p>
      </div>

      {/* Tasks */}
      <div style={{ padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ fontSize: 16, fontWeight: 500, color: '#2C2C2A' }}>
            Tareas de hoy
            {total > 0 && <span style={{ color: '#888780', fontWeight: 400, fontSize: 14 }}> · {done}/{total}</span>}
          </h2>
          <button onClick={() => { setEditingTask(null); setShowModal(true) }} style={{
            display: 'flex', alignItems: 'center', gap: 5,
            background: '#534AB7', color: '#fff', border: 'none',
            borderRadius: 20, padding: '7px 14px', fontSize: 13, fontWeight: 500,
            cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> Nueva
          </button>
        </div>

        {tasks.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '36px 20px',
            background: '#fff', borderRadius: 16, border: '1px dashed #D3D1C7',
          }}>
            <p style={{ fontSize: 14, color: '#888780' }}>No hay tareas todavía.</p>
            <p style={{ fontSize: 13, color: '#888780', marginTop: 4 }}>¡Agregá una para empezar!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={() => toggleDone(task)}
                onFocus={() => onStartFocus(task)}
                onEdit={() => { setEditingTask(task); setShowModal(true) }}
                onDelete={() => handleDelete(task.id)}
              />
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <TaskModal
          task={editingTask}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditingTask(null) }}
        />
      )}
    </div>
  )
}

function TaskCard({ task, onToggle, onFocus, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div style={{
      background: '#fff', borderRadius: 16, border: '1px solid #D3D1C7',
      padding: '14px', opacity: task.done ? 0.6 : 1,
      transition: 'opacity 200ms',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        {/* Checkbox */}
        <button onClick={onToggle} style={{
          width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: 1,
          border: task.done ? '1.5px solid #1D9E75' : '1.5px solid #D3D1C7',
          background: task.done ? '#E1F5EE' : 'transparent',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {task.done && <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
            <path d="M1 5l3.5 3.5L11 1" stroke="#1D9E75" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>}
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{
            fontSize: 15, color: '#2C2C2A',
            textDecoration: task.done ? 'line-through' : 'none',
            marginBottom: task.reward || task.steps?.length ? 8 : 0,
          }}>{task.name}</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {task.reward && (
              <span style={{
                fontSize: 12, padding: '3px 10px', borderRadius: 20,
                background: '#FBEAF0', color: '#72243E', border: '1px solid #D4537E',
              }}>{task.reward}</span>
            )}
            {task.steps?.length > 0 && (
              <span style={{
                fontSize: 12, padding: '3px 10px', borderRadius: 20,
                background: '#EEEDFE', color: '#3C3489',
              }}>{task.steps.filter(s => s.done).length}/{task.steps.length} pasos</span>
            )}
            {task.duration && (
              <span style={{
                fontSize: 12, padding: '3px 10px', borderRadius: 20,
                background: '#f5f5f3', color: '#888780',
              }}>{task.duration} min</span>
            )}
          </div>
        </div>

        {/* Menu */}
        <div style={{ position: 'relative' }}>
          <button onClick={() => setMenuOpen(!menuOpen)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#888780', fontSize: 18, padding: '0 4px', lineHeight: 1,
          }}>⋯</button>
          {menuOpen && (
            <>
              <div style={{ position: 'fixed', inset: 0, zIndex: 10 }} onClick={() => setMenuOpen(false)}/>
              <div style={{
                position: 'absolute', right: 0, top: '100%', zIndex: 20,
                background: '#fff', borderRadius: 12, border: '1px solid #D3D1C7',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)', minWidth: 130, overflow: 'hidden',
              }}>
                {!task.done && (
                  <MenuBtn onClick={() => { setMenuOpen(false); onFocus() }} color="#534AB7">▶ Iniciar foco</MenuBtn>
                )}
                <MenuBtn onClick={() => { setMenuOpen(false); onEdit() }} color="#2C2C2A">✎ Editar</MenuBtn>
                <MenuBtn onClick={() => { setMenuOpen(false); onDelete() }} color="#D4537E">× Eliminar</MenuBtn>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function MenuBtn({ onClick, children, color }) {
  return (
    <button onClick={onClick} style={{
      width: '100%', padding: '10px 14px', textAlign: 'left', background: 'none',
      border: 'none', borderBottom: '1px solid #f0f0ee', cursor: 'pointer',
      fontSize: 13, color, fontFamily: 'inherit',
    }}>{children}</button>
  )
}
