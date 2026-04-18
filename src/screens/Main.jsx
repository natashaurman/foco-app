import { useState } from 'react'
import BottomNav from '../components/BottomNav'
import Home from './Home'
import FocusMode from './FocusMode'
import Celebration from './Celebration'
import Achievements from './Achievements'
import { getTodayTasks } from '../store'

export default function Main() {
  const [tab, setTab] = useState('home')
  const [focusTask, setFocusTask] = useState(null)
  const [celebrationData, setCelebrationData] = useState(null)

  function handleStartFocus(task) {
    setFocusTask(task)
    setTab('focus')
  }

  function handleFocusComplete(result) {
    setCelebrationData({ task: focusTask, result })
    setFocusTask(null)
    setTab('celebrate')
  }

  function handleCelebrationHome() {
    setCelebrationData(null)
    setTab('home')
  }

  function handleNextTask() {
    const pending = getTodayTasks().filter(t => !t.done)
    if (pending.length > 0) {
      setFocusTask(pending[0])
      setCelebrationData(null)
      setTab('focus')
    } else {
      setCelebrationData(null)
      setTab('home')
    }
  }

  if (tab === 'focus' && focusTask) {
    return (
      <FocusMode
        task={focusTask}
        onComplete={handleFocusComplete}
        onBack={() => { setFocusTask(null); setTab('home') }}
      />
    )
  }

  if (tab === 'celebrate' && celebrationData) {
    const pending = getTodayTasks().filter(t => !t.done)
    return (
      <Celebration
        task={celebrationData.task}
        result={celebrationData.result}
        onHome={handleCelebrationHome}
        onNext={pending.length > 0 ? handleNextTask : null}
      />
    )
  }

  return (
    <>
      {tab === 'home' && <Home onStartFocus={handleStartFocus} />}
      {tab === 'focus' && (
        <div className="scroll-area page-enter" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
          <p style={{ fontSize: 15, color: '#888780', textAlign: 'center', marginBottom: 20 }}>
            Seleccioná una tarea desde Inicio para empezar.
          </p>
        </div>
      )}
      {tab === 'achievements' && <Achievements />}
      <BottomNav tab={tab} setTab={setTab} />
    </>
  )
}
