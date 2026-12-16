import { ACTIONS } from './actions'

// ---------------------------------------------------------------------------
// V1.2 智能训练计划 · 模板引擎
// ---------------------------------------------------------------------------

// 解析 sets 字符串，如 '3-5 × 6-12' / '3-4 × 30-60s' / '20-40 min'
// 返回 { sets: 中值, reps: 显示字符串, isDuration: boolean }
export function parseSets(setsStr) {
  if (!setsStr) return { sets: 3, reps: '', isDuration: false }
  const parts = setsStr.split('×').map(s => s.trim())
  const parseNum = s => {
    const m = String(s).match(/(\d+)\s*-\s*(\d+)/)
    if (m) return [parseInt(m[1], 10), parseInt(m[2], 10)]
    const n = parseInt(String(s).match(/(\d+)/)?.[1], 10)
    return [n, n]
  }
  if (parts.length === 1) {
    // 纯时长型（如 '20-40 min'）
    const [lo, hi] = parseNum(parts[0])
    const mid = Math.round((lo + hi) / 2)
    const unit = /min/.test(parts[0]) ? 'min' : 's'
    return { sets: 1, reps: mid + unit, isDuration: true, unit }
  }
  const [sLo, sHi] = parseNum(parts[0])
  const [rLo, rHi] = parseNum(parts[1])
  const sets = Math.round((sLo + sHi) / 2)
  let reps
  if (rLo === rHi) reps = String(rLo)
  else reps = rLo + '-' + rHi
  const isDuration = /s$/.test(parts[1])
  return { sets, reps, isDuration, unit: isDuration ? 's' : '' }
}

// 休息时长：力量动作 90-120s，有氧/核心 30-45s
export function restFor(muscle, difficulty) {
  if (muscle === '有氧') return 45
  if (muscle === '核心') return 30
  return difficulty >= 4 ? 120 : 90
}

const DAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

// 新手降级映射：高难度动作 → 同肌群低难度替代（保证同一天内不重复）
const EASY_FALLBACK = {
  squat: 'legpress',
  bench: 'chestpress',
  ohp: 'plank',      // 肩 → 核心（无低难度肩部动作，避免与 curl/ropepress 冲突）
  pullup: 'latpulldown',
  barrow: 'bandrow',
  hangleg: 'plank',
  deadlift: 'bandrow',
}

function pickAction(id, maxDifficulty) {
  const a = ACTIONS.find(x => x.id === id)
  if (!a) return null
  if (a.difficulty <= maxDifficulty) return a
  // 降级：优先映射表，再同肌群找低难度替代
  const mapped = EASY_FALLBACK[id] ? ACTIONS.find(x => x.id === EASY_FALLBACK[id]) : null
  const fallback = mapped || ACTIONS.find(x => x.muscle === a.muscle && x.id !== a.id && x.difficulty <= maxDifficulty)
  return fallback || a
}

// 由动作 id 列表生成一天的动作数组（同一天内动作去重）
function buildDayActions(ids, maxDifficulty) {
  const actions = []
  const used = new Set()
  for (const id of ids) {
    const a = pickAction(id, maxDifficulty)
    if (!a || used.has(a.id)) continue
    used.add(a.id)
    const p = parseSets(a.sets)
    actions.push({
      id: a.id,
      name: a.name,
      en: a.en,
      muscle: a.muscle,
      equip: a.equip,
      difficulty: a.difficulty,
      sets: p.sets,
      reps: p.reps,
      unit: p.unit || '',
      isDuration: p.isDuration,
      rest: restFor(a.muscle, a.difficulty),
    })
  }
  return actions
}

// ---------------------------------------------------------------------------
// 模板定义
// ---------------------------------------------------------------------------
export const TEMPLATES = {
  // PPL 推/拉/腿（增肌）
  PPL: {
    label: 'PPL 推/拉/腿',
    // 3 天：推、拉、腿；4/5 天：加混合日（上肢力量+核心）
    days: [
      { title: '推日 · 胸肩', focus: '胸/肩', ids: ['chestpress', 'bench', 'ohp', 'ropepress'] },
      { title: '拉日 · 背臂', focus: '背/臂', ids: ['pullup', 'latpulldown', 'barrow', 'curl'] },
      { title: '腿日 · 腿+核心', focus: '腿/核心', ids: ['squat', 'lunge', 'legpress', 'plank'] },
      { title: '混合日 · 上肢+核心', focus: '胸/背/核心', ids: ['chestpress', 'bandrow', 'curl', 'kettlebell'] },
      { title: '强化日 · 下肢+有氧', focus: '腿/有氧', ids: ['legpress', 'lunge', 'plank', 'run'] },
    ],
  },
  // HIIT 减脂向：30s 做 15s 休循环，每周 3 天
  HIIT: {
    label: 'HIIT 循环',
    // 减脂：HIIT 循环为主，4/5 天加力量日
    days: [
      { title: 'HIIT · 全身燃脂', focus: '有氧', ids: ['burpee', 'run', 'kettlebell'] },
      { title: 'HIIT · 下肢燃脂', focus: '有氧/腿', ids: ['burpee', 'lunge', 'run'] },
      { title: 'HIIT · 核心燃脂', focus: '核心/有氧', ids: ['kettlebell', 'plank', 'burpee'] },
      { title: '力量日 · 上肢', focus: '胸/背', ids: ['chestpress', 'bandrow', 'curl', 'ropepress'] },
      { title: '力量日 · 下肢', focus: '腿', ids: ['squat', 'lunge', 'legpress'] },
    ],
    // HIIT 循环：30s 做 / 15s 休
    interval: { work: 30, rest: 15 },
  },
  // 全能（塑形向）：每天 2 个肌群交替
  BALANCE: {
    label: '全能塑形',
    days: [
      { title: '胸 + 背', focus: '胸/背', ids: ['chestpress', 'bandrow'] },
      { title: '腿 + 核心', focus: '腿/核心', ids: ['squat', 'lunge', 'plank'] },
      { title: '肩 + 臂', focus: '肩/臂', ids: ['ohp', 'curl', 'ropepress'] },
      { title: '胸 + 核心', focus: '胸/核心', ids: ['chestpress', 'plank', 'kettlebell'] },
      { title: '背 + 腿', focus: '背/腿', ids: ['bandrow', 'lunge', 'plank'] },
    ],
  },
}

// goal 决定模板
const GOAL_TEMPLATE = {
  减脂: 'HIIT',
  增肌: 'PPL',
  塑形: 'BALANCE',
}

const LEVEL_MAX_DIFF = { 新手: 2, 进阶: 3, 高阶: 5 }

// ---------------------------------------------------------------------------
// generatePlan(goal, level, daysPerWeek) -> [{ day, title, focus, actions }]
// ---------------------------------------------------------------------------
export function generatePlan(goal, level, daysPerWeek) {
  const templateKey = GOAL_TEMPLATE[goal] || 'PPL'
  const tpl = TEMPLATES[templateKey]
  const maxDiff = LEVEL_MAX_DIFF[level] ?? 3
  const n = Math.min(Math.max(daysPerWeek || 3, 1), 5)

  const isHiit = templateKey === 'HIIT'
  const days = []
  // 减脂目标：HIIT 循环 + 力量日混合排布；其余模板按序取前 n 天
  for (let i = 0; i < n; i++) {
    const d = tpl.days[i]
    days.push({
      day: DAY_NAMES[i],
      title: d.title,
      focus: d.focus,
      hiit: isHiit ? tpl.interval : null,
      actions: buildDayActions(d.ids, maxDiff),
    })
  }

  return { template: templateKey, params: { goal, level, daysPerWeek: n }, generatedAt: new Date().toISOString().slice(0, 10), days }
}

// RPE 提示：若 sessions 里该动作最近 RPE 都 ≥ 9，建议增加重量
export function getRpeHint(actionId, sessions) {
  const recent = (sessions || [])
    .filter(s => s.actionId === actionId)
    .slice(-3)
  const rpes = recent
    .flatMap(s => (s.sets || []).map(x => x.rpe))
    .filter(r => typeof r === 'number' && r >= 1)
  if (rpes.length >= 2 && rpes.every(r => r >= 9)) return '该动作建议增加重量 💪'
  return null
}
