/**
 * 本地存储层（MVP 用 localStorage，V2.0 迁移 SQLite）
 * 数据模型：
 *   profile    { name, goal, weight, bodyFat, waist, heightCm }
 *   checkins   [{ date: 'YYYY-MM-DD', minutes, sets, kcal }]
 *   sessions   [{ id, date, actionId, sets: [{ reps, weight, rpe }] }]
 *   badges     [string]
 *   bodyfat    [{ id, date, weightKg, bodyFat, waistCm, photos: [{name, dataUrl}] }]
 *   community  { posts: [{ id, author, avatarEmoji, title, content, photos:[dataUrl], likes, likedByMe, comments: [...] }] }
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
    bodyfat: [],
    community: { posts: [] },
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

// ---- 体脂对比照 ----
export function addBodyFatRecord({ date, weightKg, bodyFat, waistCm, photos = [] }) {
  return updateData(d => {
    d.bodyfat = d.bodyfat || []
    d.bodyfat.push({
      id: Date.now().toString(36),
      date, weightKg, bodyFat, waistCm,
      photos,
    })
    return d
  })
}

export function deleteBodyFatRecord(id) {
  return updateData(d => {
    d.bodyfat = (d.bodyfat || []).filter(r => r.id !== id)
    return d
  })
}

// ---- 社区 ----
export const COMMUNITY_POST_LIMIT = 50

export function seedCommunity() {
  return updateData(d => {
    if (d.community && d.community.posts && d.community.posts.length) return d
    const daysAgo = n => {
      const x = new Date()
      x.setDate(x.getDate() - n)
      return x.toISOString().slice(0, 10)
    }
    d.community = { posts: [
      {
        id: 'seed-1', author: 'David', avatarEmoji: '🏋️', title: '减脂第 8 周：腰围 -4cm 的秘诀',
        content: '八周前腰围 83cm，现在 79cm。核心不是节食，而是把碳水放在训练日、把蛋白质拉到每公斤体重 1.8g，再加每周 2 次 HIIT。体脂从 19.1% 降到 17.4%，力量没有掉。',
        photos: [], likes: 132, likedByMe: false,
        comments: [
          { id: 'c-1', author: '阿杰', avatarEmoji: '🍎', text: '蛋白质这个量可以坚持吗？我试过 1.5 就顶不住了', date: daysAgo(2) },
          { id: 'c-2', author: 'David', avatarEmoji: '🏋️', text: '分四顿吃就完全没问题，每顿 30g 左右', date: daysAgo(2) },
        ],
      },
      {
        id: 'seed-2', author: '阿杰', avatarEmoji: '🍎', title: '卧推 80kg 卡了三周，我是怎么破的',
        content: '瓶颈期最怕的就是硬怼。我的做法：① 把杠铃触胸位置往下移 2cm，增加胸肌参与；② 组间休息从 90 秒拉到 3 分钟；③ 加了两组哑铃上斜卧推当辅助。第六天就推了 82.5kg，现在稳定 85。',
        photos: [], likes: 89, likedByMe: true,
        comments: [
          { id: 'c-3', author: 'Momo', avatarEmoji: '🐱', text: '休息 3 分钟这个太有用了，我平时都急着下一组', date: daysAgo(1) },
        ],
      },
      {
        id: 'seed-3', author: 'Momo', avatarEmoji: '🐱', title: 'HIIT 打卡 21 天，体重 -2.3kg',
        content: '每天 20 分钟波比跳 + 壶铃摇摆，心率全程 160 上下。21 天体脂 -1.6%，体重 -2.3kg。最大的感受是：不用饿肚子，晚上正常吃就行。附打卡截图。',
        photos: [], likes: 214, likedByMe: false,
        comments: [
          { id: 'c-4', author: 'David', avatarEmoji: '🏋️', text: '厉害！第 22 天记得加一组悬垂举腿', date: daysAgo(1) },
          { id: 'c-5', author: '阿杰', avatarEmoji: '🍎', text: '壶铃摇摆对腰不友好，注意核心收紧', date: daysAgo(0) },
        ],
      },
      {
        id: 'seed-4', author: '小林', avatarEmoji: '🐹', title: '深蹲破 100kg 当天，几个小细节',
        content: '蹲 100 那天做了三个改变：起蹲前 1 秒核心预紧、膝盖全程对准脚尖方向、杠铃放斜方肌最高处。之前老是 87.5 就卡住，其实不是力量不够，是发力顺序乱了。',
        photos: [], likes: 56, likedByMe: false, comments: [],
      },
      {
        id: 'seed-5', author: 'Kevin', avatarEmoji: '⚡', title: '新手别再一上来就练卧推了',
        content: '刚进健身房最容易犯的错误：只推不拉，胸肌练得很大、圆肩越来越严重。建议推拉比 1:1 起步，再加上每天 15 分钟面拉（face pull），肩关节会感谢你的。',
        photos: [], likes: 167, likedByMe: false,
        comments: [
          { id: 'c-6', author: '小林', avatarEmoji: '🐹', text: '确实，我圆肩就是练推太多拉太少练出来的', date: daysAgo(3) },
        ],
      },
    ]}
    return d
  })
}

export function addCommunityPost({ title, content, photos = [] }, profileName) {
  return updateData(d => {
    d.community = d.community || { posts: [] }
    const posts = d.community.posts
    if (posts.length >= COMMUNITY_POST_LIMIT) {
      posts.unshift({ id: 'overflow', author: '系统', avatarEmoji: '⚠️', title: '帖子已达上限', content: '帖子列表上限 50 条，请删除旧帖后再发布', photos: [], likes: 0, likedByMe: false, comments: [] })
      return d
    }
    posts.unshift({
      id: Date.now().toString(36),
      author: profileName || '匿名',
      avatarEmoji: '💪',
      title, content, photos,
      likes: 0, likedByMe: false, comments: [],
    })
    return d
  })
}

export function toggleCommunityPostLike(postId) {
  return updateData(d => {
    const p = (d.community?.posts || []).find(x => x.id === postId)
    if (!p) return d
    p.likedByMe = !p.likedByMe
    p.likes = Math.max(0, p.likes + (p.likedByMe ? 1 : -1))
    return d
  })
}

export function addCommunityComment(postId, text, profileName) {
  return updateData(d => {
    const p = (d.community?.posts || []).find(x => x.id === postId)
    if (!p) return d
    p.comments = p.comments || []
    p.comments.push({
      id: Date.now().toString(36),
      author: profileName || '匿名',
      avatarEmoji: '💪',
      text,
      date: new Date().toISOString().slice(0, 10),
    })
    return d
  })
}

// ---- 照片压缩（localStorage 容量有限：最长边 480px，JPEG q0.7） ----
export function compressImage(file, maxEdge = 480, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height))
        const w = Math.round(img.width * scale)
        const h = Math.round(img.height * scale)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        canvas.getContext('2d').drawImage(img, 0, 0, w, h)
        const dataUrl = canvas.toDataURL('image/jpeg', quality)
        // 100KB 上限：超限则提示（dataUrl 以 base64 计，100KB 字节 ≈ 133334 字符）
        const oversized = (dataUrl.length * 3 / 4) > 102400
        resolve({ name: file.name, dataUrl, oversized })
      }
      img.onerror = () => reject(new Error('图片解码失败'))
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
