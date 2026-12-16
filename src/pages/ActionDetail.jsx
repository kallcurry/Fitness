import { useParams } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { getAction, MUSCLE_COLOR } from '../data/actions'

export default function ActionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const a = getAction(id)

  if (!a) return <div className="p-4 text-t2">未找到该动作</div>

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-t2 text-lg">← 返回</button>
        <span className="text-xs px-3 py-1 rounded-full" style={{ background: (MUSCLE_COLOR[a.muscle] || '#8A93A6') + '22', color: MUSCLE_COLOR[a.muscle] }}>
          {a.muscle} · {a.equip}
        </span>
      </div>

      <div className="text-center">
        <h1 className="text-2xl font-bold">{a.name}</h1>
        <p className="text-t2 text-sm mt-1">{a.en}</p>
        <div className="text-amber-400 mt-2">{'★'.repeat(a.difficulty)}{'☆'.repeat(5 - a.difficulty)}</div>
      </div>

      {/* 视频占位 */}
      <div className="aspect-video rounded-2xl bg-bg flex flex-col items-center justify-center gap-2">
        <div className="text-4xl">🎬</div>
        <div className="text-t2 text-sm">90 秒教学视频（V2.0）</div>
      </div>

      {/* 组次呼吸 */}
      <div className="grid grid-cols-2 gap-2">
        <div className="card text-center">
          <div className="text-t2 text-xs">推荐组次</div>
          <div className="text-lg font-bold text-primary mt-1">{a.sets}</div>
        </div>
        <div className="card text-center">
          <div className="text-t2 text-xs">呼吸节奏</div>
          <div className="text-sm text-accent mt-1 leading-relaxed">{a.breath}</div>
        </div>
      </div>

      {/* 要点 */}
      <div className="card">
        <h2 className="font-semibold mb-2">✅ 动作要点</h2>
        <ul className="space-y-2 text-sm">
          {a.tips.map((t, i) => (
            <li key={i} className="flex gap-2"><span className="text-accent shrink-0">•</span>{t}</li>
          ))}
        </ul>
      </div>

      {/* 常见错误 */}
      <div className="card">
        <h2 className="font-semibold mb-2">⚠️ 常见错误</h2>
        <ul className="space-y-2 text-sm">
          {a.mistakes.map((m, i) => (
            <li key={i} className="flex gap-2"><span className="text-red-400 shrink-0">✕</span>{m}</li>
          ))}
        </ul>
      </div>

      <button className="btn-primary w-full">🏋️ 开始训练</button>
    </div>
  )
}
