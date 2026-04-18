import { getUser, getWeekStats, getAllAchievements, getUnlockedAchievements, getNextAchievement } from '../store'

const CAT_COLORS = {
  amber:  { bg: '#FAEEDA', border: '#EF9F27', text: '#7A4F00' },
  violet: { bg: '#EEEDFE', border: '#534AB7', text: '#3C3489' },
  rose:   { bg: '#FBEAF0', border: '#D4537E', text: '#72243E' },
}

export default function Achievements() {
  const user = getUser()
  const weekStats = getWeekStats()
  const all = getAllAchievements()
  const unlocked = getUnlockedAchievements()
  const unlockedIds = new Set(unlocked.map(a => a.id))
  const next = getNextAchievement()

  const totalTasks = weekStats.reduce((s, d) => s + d.tasks, 0)
  const totalRewards = weekStats.reduce((s, d) => s + d.rewards, 0)
  const totalMinutes = weekStats.reduce((s, d) => s + d.minutes, 0)
  const maxTasks = Math.max(...weekStats.map(d => d.tasks), 1)

  return (
    <div className="scroll-area" style={{ padding: '20px 20px 0' }}>
      <h1 style={{ fontSize: 22, fontWeight: 500, color: '#2C2C2A', marginBottom: 20 }}>Logros</h1>

      {/* Week stats */}
      <div style={{
        background: '#fff', borderRadius: 16, border: '1px solid #D3D1C7',
        padding: '16px', marginBottom: 20,
      }}>
        <p style={sectionLabel}>Esta semana</p>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <StatPill value={totalTasks} label="tareas" color="#534AB7" bg="#EEEDFE"/>
          <StatPill value={totalRewards} label="premios" color="#72243E" bg="#FBEAF0"/>
          <StatPill value={totalMinutes} label="minutos" color="#1D9E75" bg="#E1F5EE"/>
        </div>

        {/* Bar chart */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', height: 56 }}>
          {weekStats.map(day => (
            <div key={day.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{
                width: '100%', borderRadius: '4px 4px 0 0',
                background: day.tasks > 0 ? '#534AB7' : '#EEEDFE',
                height: day.tasks > 0 ? `${(day.tasks / maxTasks) * 44 + 8}px` : '4px',
                transition: 'height 400ms ease',
                minHeight: 4,
              }}/>
              <span style={{ fontSize: 10, color: '#888780', textTransform: 'capitalize' }}>{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Next achievement */}
      {next && (
        <div style={{
          background: '#fff', borderRadius: 16, border: '1px solid #D3D1C7',
          padding: '14px 16px', marginBottom: 20,
        }}>
          <p style={sectionLabel}>Próximo logro</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12, flexShrink: 0,
              background: CAT_COLORS[next.category].bg,
              border: `1px solid ${CAT_COLORS[next.category].border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18,
            }}>🔒</div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 500, color: '#2C2C2A', marginBottom: 4 }}>{next.label}</p>
              <div style={{ height: 6, background: '#EEEDFE', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 3, background: '#534AB7',
                  width: `${Math.min((next.progress / next.target) * 100, 100)}%`,
                  transition: 'width 600ms ease',
                }}/>
              </div>
              <p style={{ fontSize: 11, color: '#888780', marginTop: 3 }}>{next.progress} / {next.target}</p>
            </div>
          </div>
        </div>
      )}

      {/* All achievements */}
      <p style={sectionLabel}>Todos los logros</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 20 }}>
        {all.map(ach => {
          const isUnlocked = unlockedIds.has(ach.id)
          const c = CAT_COLORS[ach.category]
          return (
            <div key={ach.id} style={{
              background: isUnlocked ? c.bg : '#fff',
              borderRadius: 16, border: `1px solid ${isUnlocked ? c.border : '#D3D1C7'}`,
              padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12,
              opacity: isUnlocked ? 1 : 0.55,
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                background: isUnlocked ? '#fff' : '#f5f5f3',
                border: `1px solid ${isUnlocked ? c.border : '#D3D1C7'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20,
              }}>
                {ach.category === 'amber' ? '🏆' : ach.category === 'violet' ? '⚡' : '💗'}
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 500, color: isUnlocked ? c.text : '#2C2C2A', marginBottom: 2 }}>
                  {ach.label}
                </p>
                <p style={{ fontSize: 12, color: '#888780' }}>{ach.desc}</p>
              </div>
              {isUnlocked && (
                <div style={{ marginLeft: 'auto', flexShrink: 0 }}>
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="9" fill={c.border}/>
                    <path d="M6 10l3 3 5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function StatPill({ value, label, color, bg }) {
  return (
    <div style={{ textAlign: 'center', flex: 1 }}>
      <div style={{ fontSize: 26, fontWeight: 500, color }}>{value}</div>
      <div style={{ fontSize: 11, color: '#888780' }}>{label}</div>
    </div>
  )
}

const sectionLabel = {
  fontSize: 11, fontWeight: 500, color: '#888780',
  textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 12,
}
