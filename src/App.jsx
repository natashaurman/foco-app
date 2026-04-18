import { useState, useEffect } from 'react'
import { isOnboarded } from './store'
import Onboarding from './screens/Onboarding'
import Main from './screens/Main'

export default function App() {
  const [screen, setScreen] = useState(null)

  useEffect(() => {
    setScreen(isOnboarded() ? 'main' : 'onboarding')
  }, [])

  if (!screen) return null

  if (screen === 'onboarding') {
    return (
      <div className="app-shell">
        <Onboarding onDone={() => setScreen('main')} />
      </div>
    )
  }

  return (
    <div className="app-shell">
      <Main />
    </div>
  )
}
