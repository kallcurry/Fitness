// AI 动作纠错：每个动作的标准角度规则
// angle 类型:
//   hip  —— 髋关节角 = angle(膝, 髋, 肩)
//   elbow —— 肘关节角 = angle(肩, 肘, 腕)
//   torso —— 躯干倾斜角（肩-髋连线与水平线夹角，绝对值）
//   rhythm —— 有氧动作，不做角度判定，只提示保持节奏
//
// 判定逻辑（FormCoach.jsx 实现）：
//   angle < min  → 触发 belowMsg（如"蹲深不足"）
//   angle > max  → 触发 aboveMsg（如"塌腰"）
//   连续超限 > 5 次 → 提示"请暂停调整姿势"

export const FORM_RULES = {
  // ---- 深蹲类：髋关节角 ----
  squat:      { angle: 'hip', angleName: '髋关节角', min: 90, max: 150, belowMsg: '蹲深不足 / 膝盖内扣风险，再蹲深一点' },
  legpress:   { angle: 'hip', angleName: '髋关节角', min: 90, max: 150, belowMsg: '蹬伸不足，回收至 90° 再蹬出' },
  lunge:      { angle: 'hip', angleName: '髋关节角', min: 90, max: 150, belowMsg: '下蹲幅度不足，后膝接近触地' },

  // ---- 划船 / 卧推类：肘关节角 ----
  bench:      { angle: 'elbow', angleName: '肘关节角', min: 90, max: 170, belowMsg: '肘部过度弯曲，下放至胸部即可' },
  pullup:     { angle: 'elbow', angleName: '肘关节角', min: 90, max: 170, belowMsg: '肘部过度弯曲，避免半程借力' },
  latpulldown:{ angle: 'elbow', angleName: '肘关节角', min: 90, max: 170, belowMsg: '肘部过度弯曲，肘引向身体两侧' },
  ropepress:  { angle: 'elbow', angleName: '肘关节角', min: 90, max: 170, belowMsg: '下压过度，快锁肘前停住' },
  chestpress: { angle: 'elbow', angleName: '肘关节角', min: 90, max: 170, belowMsg: '推过头锁肘，顶峰停 1 秒' },
  barrow:     { angle: 'elbow', angleName: '肘关节角', min: 90, max: 170, belowMsg: '肘部过度弯曲，划向腰部即可' },
  bandrow:    { angle: 'elbow', angleName: '肘关节角', min: 90, max: 170, belowMsg: '划船幅度不足，肘贴身体划向腰部' },
  curl:       { angle: 'elbow', angleName: '肘关节角', min: 90, max: 170, belowMsg: '肘部过度弯曲，避免甩动借力' },

  // ---- 推举类：肘关节角 ----
  ohp:        { angle: 'elbow', angleName: '肘关节角', min: 90, max: 180, belowMsg: '推举幅度不足，全程不要拱腰' },
  pushup:     { angle: 'elbow', angleName: '肘关节角', min: 90, max: 180, belowMsg: '下放不足 / 肘部过度弯曲，胸部接近地面' },

  // ---- 核心类：躯干倾斜角（肩-髋连线与水平夹角） ----
  plank:      { angle: 'torso', angleName: '躯干倾斜角', min: 0, max: 10, aboveMsg: '塌腰了！腹部收紧，臀部与膝盖同高' },
  kettlebell: { angle: 'torso', angleName: '躯干倾斜角', min: 0, max: 20, aboveMsg: '用腰甩起了，改用髋铰链发力' },
  hangleg:    { angle: 'torso', angleName: '躯干倾斜角', min: 0, max: 15, aboveMsg: '甩腿借力，骨盆后倾启动' },

  // ---- 有氧类：只提示保持节奏，不做角度判定 ----
  burpee:     { angle: 'rhythm', angleName: '节奏', tip: '保持节奏连贯，落地屈膝缓冲' },
  run:        { angle: 'rhythm', angleName: '节奏', tip: '保持节奏，3 步一循环呼吸' },
}

export function getRule(actionId) {
  return FORM_RULES[actionId] || null
}
