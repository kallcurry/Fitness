/**
 * 本地存储层（MVP 用 localStorage，V2.0 迁移 SQLite）
 * 数据模型：
 *   profile    { name, goal, weight, bodyFat, waist, heightCm }
 *   checkins   [{ date: 'YYYY-MM-DD', minutes, sets, kcal }]
 *   sessions   [{ id, date, actionId, sets: [{ reps, weight, rpe }] }]
 *   badges     [string]
 */
const KEY = 'pulse_mvp'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return {
    profile: { name: 'David', goal: '减脂', weight: 68.4, bodyFat: 18.2, waist: 79, heightCm: 175 },
    checkins: seedCheckins(),
    sessions: [],
    badges: ['🔥','💪','📈','🎯'],
    streak: 23,
  }
}

function seedCheckins() {
  // 最近 14 天的打卡记录（模拟数据）
  const arr = []
  const pattern = [1,0,2,1,3,0,2,1,0,1,2,3,1,0]
  const now = new Date()
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const level = pattern[13 - i]
    if (level > 0) {
      arr.push({
        date: d.toISOString().slice(0, 10),
        minutes: level * 15,
        sets: level * 8,
        kcal: level * 45,
      })
    }
  }
  return arr
}

function save(data) {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function getData() { return load() }

export function updateData(mutator) {
  const data = load()
  const next = mutator(data) || data
  save(next)
  return next
}

// ---- 打卡 ----
export function checkinToday({ minutes, sets, kcal }) {
  return updateData(d => {
    const today = new Date().toISOString().slice(0, 10)
    d.checkins = d.checkins.filter(c => c.date !== today)
    d.checkins.push({ date: today, minutes, sets, kcal })
    d.streak += 1
    return d
  })
}

export function isCheckedInToday() {
  const d = load()
  const today = new Date().toISOString().slice(0, 10)
  return d.checkins.some(c => c.date === today)
}

// ---- 训练记录 ----
export function addSession(actionId, sets) {
  return updateData(d => {
    d.sessions.push({
      id: Date.now().toString(36),
      date: new Date().toISOString().slice(0, 10),
      actionId,
      sets,
    })
    return d
  })
}

// ---- 身体数据 ----
export function updateProfile(fields) {
  return updateData(d => {
    d.profile = { ...d.profile, ...fields }
    return d
  })
}

// ---- 徽章 ----
export function addBadge(b) {
  return updateData(d => {
    if (!d.badges.includes(b)) d.badges.push(b)
    return d
  })
}
