const KEYS = {
  USER: 'foco_user',
  TASKS: 'foco_tasks',
  ACHIEVEMENTS: 'foco_achievements',
  STATS: 'foco_stats',
  ONBOARDED: 'foco_onboarded',
}

function get(key, fallback = null) {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch { return fallback }
}

function set(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// ── User ─────────────────────────────────────────────────────────────────────

export function getUser() {
  return get(KEYS.USER, { name: '', rewards: [], xp: 0, level: 1, streak: 0, lastActiveDate: null })
}

export function saveUser(user) {
  set(KEYS.USER, user)
}

export function isOnboarded() {
  return !!get(KEYS.ONBOARDED)
}

export function markOnboarded() {
  set(KEYS.ONBOARDED, true)
}

// ── XP / Levels ──────────────────────────────────────────────────────────────

const LEVEL_THRESHOLDS = [0, 200, 500, 1000, 2000]

export function calcLevel(xp) {
  let level = 1
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1
  }
  return Math.min(level, 5)
}

export function xpForLevel(level) {
  return LEVEL_THRESHOLDS[level - 1] ?? 0
}

export function xpForNextLevel(level) {
  return LEVEL_THRESHOLDS[level] ?? LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]
}

export function addXP(amount) {
  const user = getUser()
  user.xp += amount
  user.level = calcLevel(user.xp)
  saveUser(user)
  return user
}

// ── Streak ───────────────────────────────────────────────────────────────────

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function yesterdayStr() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

export function updateStreak() {
  const user = getUser()
  const today = todayStr()
  if (user.lastActiveDate === today) return user
  if (user.lastActiveDate === yesterdayStr()) {
    user.streak = (user.streak || 0) + 1
    user.xp += 50
    user.level = calcLevel(user.xp)
  } else if (user.lastActiveDate !== today) {
    user.streak = 1
  }
  user.lastActiveDate = today
  saveUser(user)
  return user
}

// ── Tasks ─────────────────────────────────────────────────────────────────────

export function getTasks() {
  return get(KEYS.TASKS, [])
}

export function saveTasks(tasks) {
  set(KEYS.TASKS, tasks)
}

export function addTask(task) {
  const tasks = getTasks()
  tasks.push({ ...task, id: crypto.randomUUID(), done: false, createdAt: Date.now() })
  saveTasks(tasks)
  return tasks
}

export function updateTask(id, patch) {
  const tasks = getTasks().map(t => t.id === id ? { ...t, ...patch } : t)
  saveTasks(tasks)
  return tasks
}

export function deleteTask(id) {
  const tasks = getTasks().filter(t => t.id !== id)
  saveTasks(tasks)
  return tasks
}

export function getTodayTasks() {
  const today = todayStr()
  return getTasks().filter(t => t.date === today)
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export function getStats() {
  return get(KEYS.STATS, {})
}

export function recordTaskCompleted(rewardUsed = false, minutesFocused = 0) {
  const stats = getStats()
  const today = todayStr()
  if (!stats[today]) stats[today] = { tasks: 0, rewards: 0, minutes: 0 }
  stats[today].tasks += 1
  if (rewardUsed) stats[today].rewards += 1
  stats[today].minutes += minutesFocused
  set(KEYS.STATS, stats)
}

export function getWeekStats() {
  const stats = getStats()
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    days.push({ date: key, label: d.toLocaleDateString('es', { weekday: 'short' }), ...(stats[key] || { tasks: 0, rewards: 0, minutes: 0 }) })
  }
  return days
}

// ── Achievements ──────────────────────────────────────────────────────────────

const ALL_ACHIEVEMENTS = [
  { id: 'first_task',   label: 'Primera tarea',   desc: 'Completaste tu primera tarea',       category: 'amber',  target: 1,  type: 'total_tasks' },
  { id: 'three_tasks',  label: 'Arrancaste',       desc: 'Completaste 3 tareas',               category: 'amber',  target: 3,  type: 'total_tasks' },
  { id: 'turbo',        label: 'Modo turbo',       desc: '3 tareas en un mismo día',           category: 'violet', target: 3,  type: 'tasks_today' },
  { id: 'week_streak',  label: 'Primera semana',   desc: '7 días seguidos',                    category: 'amber',  target: 7,  type: 'streak' },
  { id: 'self_care',    label: 'Auto-cuidadora',   desc: 'Usaste 5 premios',                   category: 'rose',   target: 5,  type: 'total_rewards' },
  { id: 'unstoppable',  label: 'Imparable',        desc: '10 días seguidos',                   category: 'violet', target: 10, type: 'streak' },
]

export function getAllAchievements() {
  return ALL_ACHIEVEMENTS
}

export function getUnlockedAchievements() {
  return get(KEYS.ACHIEVEMENTS, [])
}

export function checkAndUnlockAchievements() {
  const unlocked = getUnlockedAchievements()
  const unlockedIds = new Set(unlocked.map(a => a.id))
  const stats = getStats()
  const user = getUser()
  const today = todayStr()
  const totalTasks = Object.values(stats).reduce((s, d) => s + d.tasks, 0)
  const totalRewards = Object.values(stats).reduce((s, d) => s + d.rewards, 0)
  const tasksToday = stats[today]?.tasks || 0
  const newlyUnlocked = []

  for (const ach of ALL_ACHIEVEMENTS) {
    if (unlockedIds.has(ach.id)) continue
    let progress = 0
    if (ach.type === 'total_tasks') progress = totalTasks
    if (ach.type === 'tasks_today') progress = tasksToday
    if (ach.type === 'streak') progress = user.streak
    if (ach.type === 'total_rewards') progress = totalRewards
    if (progress >= ach.target) {
      unlocked.push({ ...ach, unlockedAt: Date.now() })
      newlyUnlocked.push(ach)
    }
  }
  set(KEYS.ACHIEVEMENTS, unlocked)
  return newlyUnlocked
}

export function getNextAchievement() {
  const unlocked = new Set(getUnlockedAchievements().map(a => a.id))
  const stats = getStats()
  const user = getUser()
  const today = todayStr()
  const totalTasks = Object.values(stats).reduce((s, d) => s + d.tasks, 0)
  const totalRewards = Object.values(stats).reduce((s, d) => s + d.rewards, 0)
  const tasksToday = stats[today]?.tasks || 0

  for (const ach of ALL_ACHIEVEMENTS) {
    if (unlocked.has(ach.id)) continue
    let progress = 0
    if (ach.type === 'total_tasks') progress = totalTasks
    if (ach.type === 'tasks_today') progress = tasksToday
    if (ach.type === 'streak') progress = user.streak
    if (ach.type === 'total_rewards') progress = totalRewards
    return { ...ach, progress }
  }
  return null
}
