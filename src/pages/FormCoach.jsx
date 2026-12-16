import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ACTIONS, getAction, MUSCLE_COLOR } from '../data/actions'
import { FORM_RULES } from '../data/formRules'

// 加载 MediaPipe 资源
async function loadPoseLandmarker() {
  const vision = await import('@mediapipe/tasks-vision')
  const { FilesetResolver, PoseLandmarker } = vision
  const resolver = FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm'
  )
  const modelAsset = new URL('/models/pose_landmarker_lite.task', import.meta.url).href
  const landmarker = await PoseLandmarker.createFromOptions(resolver, {
    baseOptions: { modelAsset: modelAsset, delegate: 'CPU' },
    runningMode: 'VIDEO',
    numPoses: 1,
  })
  return landmarker
}

// 角度工具：顶点 b 处由 a-b-c 构成的角（度）
function angle(a, b, c) {
  const v1 = { x: a.x - b.x, y: a.y - b.y }
  const v2 = { x: c.x - b.x, y: c.y - b.y }
  const dot = v1.x * v2.x + v1.y * v2.y
  const m1 = Math.hypot(v1.x, v1.y)
  const m2 = Math.hypot(v2.x, v2.y)
  if (m1 === 0 || m2 === 0) return null
  const cos = Math.max(-1, Math.min(1, dot / (m1 * m2)))
  return (Math.acos(cos) * 180) / Math.PI
}

// 置信度不足视为不可用
function lm(list, i) {
  if (!list || !list[i]) return null
  const p = list[i]
  return p.visibility >= 0.5 ? p : null
}

// 按规则从 landmarks 取关键角度
function computeAngle(rule, landmarks) {
  if (!landmarks) return null
  // MediaPipe Pose 33 点索引：肩 11/12，肘 13/14，腕 15/16，髋 23/24，膝 25/26
  if (rule.angle === 'hip') {
    // 选择置信度更高一侧的 膝-髋-肩
    const hipL = lm(landmarks, 23), hipR = lm(landmarks, 24)
    const shL = lm(landmarks, 11), shR = lm(landmarks, 12)
    const knL = lm(landmarks, 25), knR = lm(landmarks, 26)
    const sideL = hipL && shL && knL
    const sideR = hipR && shR && knR
    let hip, kn, sh
    if (sideL && (!sideR || hipL.visibility >= hipR.visibility)) { hip = hipL; kn = knL; sh = shL }
    else if (sideR) { hip = hipR; kn = knR; sh = shR }
    else return null
    return { value: angle(kn, hip, sh), point: hip }
  }
  if (rule.angle === 'elbow') {
    // 选择置信度更高一侧的 肩-肘-腕
    const shL = lm(landmarks, 11), shR = lm(landmarks, 12)
    const elL = lm(landmarks, 13), elR = lm(landmarks, 14)
    const wrL = lm(landmarks, 15), wrR = lm(landmarks, 16)
    const sideL = shL && elL && wrL
    const sideR = shR && elR && wrR
    let sh, el, wr
    if (sideL && (!sideR || elL.visibility >= elR.visibility)) { sh = shL; el = elL; wr = wrL }
    else if (sideR) { sh = shR; el = elR; wr = wrR }
    else return null
    return { value: angle(sh, el, wr), point: el }
  }
  if (rule.angle === 'torso') {
    // 肩-髋连线与水平线夹角（0°=水平，越大越垂直）
    const shL = lm(landmarks, 11), shR = lm(landmarks, 12)
    const hipL = lm(landmarks, 23), hipR = lm(landmarks, 24)
    let sh, hip
    if (shL && hipL && (!shR || shL.visibility >= shR.visibility)) { sh = shL; hip = hipL }
    else if (shR && hipR) { sh = shR; hip = hipR }
    else return null
    const dy = sh.y - hip.y
    const dx = sh.x - hip.x
    const tilt = Math.abs(Math.atan2(dy, Math.abs(dx)) * (180 / Math.PI))
    return { value: tilt, point: sh }
  }
  return null
}

// 判定状态: 'ok' | 'bad' | null（无数据）
function judge(rule, result) {
  if (!result) return null
  const { value } = result
  if (rule.angle === 'rhythm') return 'ok'
  if (value < rule.min) return 'bad'
  if (value > rule.max) return 'bad'
  return 'ok'
}

// 画骨架：橙色连线 + 关键点圆点（MediaPipe Pose 33 点：肩 11/12，髋 23/24，膝 25/26，踝 27/28，肘 13/14，腕 15/16）
const POSE_CONNECTIONS = [
  [11, 12],
  [11, 13], [13, 15], [15, 17],
  [12, 14], [14, 16], [16, 18],
  [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [25, 29],
  [24, 26], [26, 28], [26, 30],
  [11, 0], [12, 0],
]

function drawSkeleton(ctx, landmarks, w, h, status, badPoint) {
  if (!landmarks) return
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  // 连线（橙色）
  ctx.strokeStyle = '#FF6A3D'
  ctx.globalAlpha = 0.9
  for (const [a, b] of POSE_CONNECTIONS) {
    const pa = lm(landmarks, a), pb = lm(landmarks, b)
    if (!pa || !pb) continue
    ctx.beginPath()
    ctx.moveTo(pa.x * w, pa.y * h)
    ctx.lineTo(pb.x * w, pb.y * h)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  // 关键点圆点
  ctx.fillStyle = '#FF6A3D'
  for (let i = 0; i < landmarks.length; i++) {
    const p = lm(landmarks, i)
    if (!p) continue
    ctx.beginPath()
    ctx.arc(p.x * w, p.y * h, 4, 0, Math.PI * 2)
    ctx.fill()
  }
  // 超限关节标注圈
  if (status === 'bad' && badPoint) {
    ctx.strokeStyle = '#FF6A3D'
    ctx.lineWidth = 3
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.arc(badPoint.x * w, badPoint.y * h, 22, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
  }
}

function flipX(ctx, w) {
  // 视频是镜像显示（facingMode: user），画布叠加层同步水平翻转
  ctx.setTransform(-1, 0, 0, 1, w, 0)
}

const FPS_INTERVAL = 1000 / 15 // ~15fps

export default function FormCoach() {
  const navigate = useNavigate()
  const [actionId, setActionId] = useState('squat')
  const [camState, setCamState] = useState('idle') // idle | loading | running | denied
  const [running, setRunning] = useState(false)
  const [hud, setHud] = useState({ status: null, value: null, badMsg: null, streak: 0, noPose: false })

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const landmarkerRef = useRef(null)
  const rafRef = useRef(0)
  const lastTsRef = useRef(0)
  const streakRef = useRef(0)
  const streamRef = useRef(null)
  const ruleRef = useRef(FORM_RULES[actionId])
  const runningRef = useRef(false)

  ruleRef.current = FORM_RULES[actionId] || null
  runningRef.current = running

  const action = getAction(actionId)

  // 初始化摄像头 + 模型
  useEffect(() => {
    let cancelled = false

    async function loop() {
      rafRef.current = requestAnimationFrame(loop)
      if (cancelled) return
      const video = videoRef.current
      const mp = landmarkerRef.current
      if (!video || !mp || !runningRef.current || video.readyState < 2) return
      const now = performance.now()
      if (now - lastTsRef.current < FPS_INTERVAL) return
      lastTsRef.current = now

      mp.detectForVideo(video, now)
      const res = mp.latestResult
      const landmarks = res && res.landmarks && res.landmarks[0]
      const rule = ruleRef.current
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      const w = canvas.width, h = canvas.height
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, w, h)
      flipX(ctx, w)

      if (!landmarks) {
        streakRef.current = 0
        setHud(s => (s.noPose ? s : { ...s, noPose: true, status: null, badMsg: null }))
        return
      }

      const result = rule && rule.angle !== 'rhythm' ? computeAngle(rule, landmarks) : null
      const status = rule ? judge(rule, result) : null
      let badMsg = null
      if (status === 'bad' && result) {
        badMsg = result.value < rule.min ? rule.belowMsg : rule.aboveMsg
        streakRef.current += 1
      } else {
        streakRef.current = 0
      }
      const streak = streakRef.current
      drawSkeleton(ctx, landmarks, w, h, status, result ? result.point : null)
      setHud({ status, value: result ? Math.round(result.value) : null, badMsg, streak, noPose: false })
    }

    async function init() {
      try {
        setCamState('loading')
        const mp = await loadPoseLandmarker()
        if (cancelled) { mp.close(); return }
        landmarkerRef.current = mp
        const stream = await navigator.mediaDevices.getUserMedia({
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        })
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return }
        streamRef.current = stream
        const video = videoRef.current
        if (!video) return
        video.srcObject = stream
        await video.play().catch(() => {})
        setCamState('running')
        setRunning(true)
        loop()
      } catch (e) {
        if (cancelled) return
        setCamState('denied')
      }
    }

    init()
    return () => {
      cancelled = true
      cancelAnimationFrame(rafRef.current)
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop())
      if (landmarkerRef.current) landmarkerRef.current.close()
    }
  }, [])

  const rule = FORM_RULES[actionId] || null
  const pauseToggle = useCallback(() => setRunning(r => !r), [])
  const resetStreak = () => { streakRef.current = 0; setHud(s => ({ ...s, streak: 0, badMsg: null })) }

  // ---------- 摄像头失败引导页 ----------
  if (camState === 'denied' || camState === 'idle') {
    return (
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold">AI 纠错 🤖</h1>
        <div className="card space-y-4">
          <div className="text-4xl text-center">📷</div>
          <div className="text-center">
            <div className="font-semibold text-lg">需要摄像头权限</div>
            <p className="text-t2 text-sm mt-2">
              AI 纠错需要你打开手机/浏览器的摄像头，对着镜头做动作，
              MediaPipe 姿态估计会实时分析你的关节角度并给出纠正提示。
            </p>
          </div>
          {camState === 'denied' && (
            <div className="text-accent text-sm">
              ⚠️ 摄像头被拒绝或不可用。请在浏览器/系统设置中允许摄像头权限后刷新页面。
            </div>
          )}
          <button
            className="btn-ghost w-full"
            onClick={() => { setCamState('loading'); window.location.reload() }}
          >
            🔁 重试
          </button>
          <a
            href="/action/squat"
            onClick={e => { e.preventDefault(); navigate('/action/' + actionId) }}
            className="block text-center text-primary font-medium"
          >
            没有摄像头？查看图文教学 →
          </a>
        </div>
      </div>
    )
  }

  // ---------- 主界面 ----------
  const ok = hud.status === 'ok'
  const bad = hud.status === 'bad'
  const pauseWarn = bad && hud.streak > 5

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">AI 纠错 🤖</h1>
        <span className="chip" style={{ color: action ? MUSCLE_COLOR[action.muscle] : undefined }}>
          {action ? action.muscle : ''}
        </span>
      </div>

      {/* 选动作 */}
      <div className="card">
        <label className="text-t2 text-xs block mb-1">选择动作</label>
        <select
          value={actionId}
          onChange={e => setActionId(e.target.value)}
          className="w-full bg-bg text-t1 rounded-xl px-3 py-2.5 text-sm border border-white/10 outline-none focus:border-primary"
        >
          {ACTIONS.map(a => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </div>

      {/* 视频 + 骨架叠加 */}
      <div className="relative rounded-2xl overflow-hidden bg-card">
        <video ref={videoRef} playsInline muted className="w-full block -scale-x-100" style={{ aspectRatio: '4/3' }} />
        <canvas ref={canvasRef} width={640} height={480} className="absolute inset-0 w-full h-full pointer-events-none" />

        {/* HUD */}
        <div className="absolute top-2 left-2 right-2 flex items-start gap-2 pointer-events-none">
          <div
            className={`rounded-xl px-3 py-2 backdrop-blur flex-1 ${
              ok ? 'bg-emerald-500/20 text-emerald-300' :
              bad ? 'bg-primary/25 text-primary' :
              'bg-card/70 text-t2'
            }`}
          >
            {hud.noPose ? (
              <div className="text-sm font-medium">📷 未检测到人体，请让摄像头看到全身</div>
            ) : ok && rule && rule.angle === 'rhythm' ? (
              <div className="text-sm font-medium">✓ 动作标准 · {rule.tip}</div>
            ) : ok ? (
              <div className="text-sm font-medium">✓ 动作标准</div>
            ) : bad ? (
              <div className="text-sm font-medium">⚠ {hud.badMsg}</div>
            ) : (
              <div className="text-sm font-medium">分析中…</div>
            )}
            {pauseWarn && (
              <div className="text-sm font-bold text-primary mt-1">⏸ 连续超限 {hud.streak} 次，请暂停调整姿势</div>
            )}
          </div>
        </div>

        {/* 数据角标 */}
        {rule && !hud.noPose && (
          <div className="absolute bottom-2 left-2 rounded-xl bg-card/70 backdrop-blur px-3 py-2 pointer-events-none">
            {rule.angle === 'rhythm' ? (
              <div className="text-xs text-t2">🎵 {rule.tip}</div>
            ) : (
              <div className="text-xs space-y-0.5">
                <div className="text-t1 font-semibold text-sm">{rule.angleName}: {hud.value != null ? hud.value + '°' : '--°'}</div>
                <div className="text-t2">标准 {rule.min}° - {rule.max}°</div>
                <div className={hud.streak > 0 ? 'text-primary' : 'text-t2'}>
                  连续超限: {hud.streak} 次{hud.streak > 5 ? ' ⚠' : ''}
                </div>
              </div>
            )}
          </div>
        )}

        {camState === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg/70">
            <div className="text-t1">⏳ 正在加载 AI 模型…</div>
          </div>
        )}
      </div>

      {/* 标准提示（来自动作库） */}
      {action && (
        <div className="card">
          <div className="font-semibold mb-2">{action.name} · 动作要点</div>
          <div className="flex flex-wrap gap-1.5">
            {action.tips.map((t, i) => <span key={i} className="chip">{t}</span>)}
          </div>
        </div>
      )}

      {/* 底部按钮 */}
      <div className="grid grid-cols-3 gap-2">
        <button onClick={pauseToggle} className={running ? 'btn-ghost' : 'btn-primary'}>
          {running ? '⏸ 暂停' : '▶ 开始'}
        </button>
        <button onClick={resetStreak} className="btn-ghost">🔄 重置计数</button>
        <button onClick={() => navigate('/action/' + actionId)} className="btn-ghost">📖 图文教学</button>
      </div>
    </div>
  )
}
