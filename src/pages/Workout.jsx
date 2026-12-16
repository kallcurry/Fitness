import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ACTIONS, MUSCLE_COLOR } from '../data/actions'
import { getVideos } from '../data/videos'
import VideoPlayer from '../components/VideoPlayer'
import { addSession } from '../lib/storage'

export default function Workout() {
  const [params] = useSearchParams()
  const startId = params.get('start')
  const startAction = startId ? ACTIONS.find(a => a.id === startId) : null

  return startAction ? <FollowUp action={startAction} /> : <PlanBuilder />
}

function FollowUp({ action }) {
  const targetSets = parseInt(action.sets.split('×')[0]?.trim() || '3')
  const [setsDone, setSetsDone] = useState([])
  const [currentSet, setCurrentSet] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const [resting, setResting] = useState(false)
  const [showVideo, setShowVideo] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(timerRef.current)
  }, [])

  function startRest() {
    setResting(true)
    setRunning(true)
    setTimeout(() => { setResting(false); setRunning(false); setSeconds(0) }, 60000)
  }

  function completeSet() {
    const reps = targetSets >= 10 ? 12 : 8
    const weight = action.equip !== '无器械' ? 20 : 0
    const rpe = 7
    setSetsDone(s => [...s, { reps, weight, rpe }])
    setCurrentSet(c => c + 1)
    startRest()
  }

  function finish() {
    addSession(action.id, setsDone)
    alert('训练完成！已记录 ' + setsDone.length + ' 组')
  }

  const video = getVideos(action.id)[0] || null

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div className="p-4 space-y-4">
      <div className="card flex items-center gap-3">
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
          style={{ background: (MUSCLE_COLOR[action.muscle] || '#8A93A6') + '22', color: MUSCLE_COLOR[action.muscle] }}
        >
          💪
        </div>
        <div>
          <div className="text-lg font-bold">{action.name}</div>
          <div className="text-t2 text-sm">{action.muscle} · {action.equip}</div>
        </div>
      </div>

      {/* 教学视频（V2.0 接入） */}
      {video ? (
        <div>
          <button
            onClick={() => setShowVideo(o => !o)}
            className="btn-ghost w-full text-sm"
          >
            {showVideo ? '收起教学视频' : '▶ 看教学'}
          </button>
          {showVideo && (
            <div className="mt-2">
              <VideoPlayer video={video} compact />
            </div>
          )}
        </div>
      ) : (
        <div className="aspect-video rounded-2xl bg-bg flex flex-col items-center justify-center gap-2">
          <div className="text-4xl">🎬</div>
          <div className="text-t2 text-sm">该动作教学视频即将上线</div>
        </div>
      )}

      {/* 计时器 */}
      <div className="card text-center">
        <div className="text-t2 text-xs mb-1">{resting ? '休息中' : running ? '训练进行中' : '准备开始'}</div>
        <div className="text-5xl font-bold tracking-wider tabular-nums" style={{ color: resting ? '#22D3EE' : '#FF6A3D' }}>
          {mm}:{ss}
        </div>
        {!running && (
          <button onClick={() => setRunning(true)} className="btn-primary w-full mt-3">
            {resting ? '继续' : '开始计时'}
          </button>
        )}
      </div>

      {/* 组次进度 */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">组次进度</h2>
          <span className="text-t2 text-xs">第 {Math.min(currentSet + 1, targetSets)} / {targetSets} 组</span>
        </div>
        <div className="flex gap-1.5 mb-3">
          {Array.from({ length: targetSets }).map((_, i) => (
            <div key={i} className={`flex-1 h-2 rounded-full ${i < setsDone.length ? 'bg-primary' : i === currentSet && running ? 'bg-accent' : 'bg-bg'}`} />
          ))}
        </div>
        {setsDone.map((s, i) => (
          <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 text-sm">
            <span className="text-t2">第 {i + 1} 组</span>
            <span>{s.reps} 次 · {s.weight > 0 ? s.weight + 'kg' : '自重'} · RPE {s.rpe}</span>
          </div>
        ))}
        <div className="grid grid-cols-2 gap-2 mt-3">
          <button onClick={completeSet} className="btn-ghost" disabled={running}>完成本组</button>
          <button onClick={finish} className="btn-primary">结束训练</button>
        </div>
      </div>

      {/* 要点提示 */}
      <div className="card">
        <h2 className="font-semibold mb-2">📋 动作要点</h2>
        <ul className="space-y-1.5 text-sm text-t2">
          {action.tips.map((t, i) => <li key={i} className="flex gap-2"><span className="text-accent">•</span>{t}</li>)}
        </ul>
        <div className="mt-3 text-sm">
          <span className="text-t2">呼吸：</span>
          <span className="text-accent">{action.breath}</span>
        </div>
      </div>
    </div>
  )
}

function PlanBuilder() {
  const [selected, setSelected] = useState([])

  function toggle(id) {
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])
  }

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-bold">训练计划</h1>

      <div className="card">
        <h2 className="font-semibold mb-2">选择动作（{selected.length}）</h2>
        <div className="grid grid-cols-2 gap-2">
          {ACTIONS.map(a => (
            <button
              key={a.id}
              onClick={() => toggle(a.id)}
              className={`p-3 rounded-xl text-left transition-colors ${
                selected.includes(a.id) ? 'bg-primary/20 border border-primary' : 'bg-bg border border-transparent'
              }`}
            >
              <div className="font-medium text-sm truncate">{a.name}</div>
              <div className="text-t2 text-xs mt-1">{a.muscle} · {'★'.repeat(a.difficulty)}</div>
            </button>
          ))}
        </div>
      </div>

      {selected.length > 0 && (
        <button className="btn-primary w-full">开始跟练（{selected.length} 个动作）</button>
      )}

      <div className="card">
        <h2 className="font-semibold mb-2">预设计划</h2>
        {[
          { name: '全身燃脂 HIIT', desc: '波比跳 + 壶铃摇摆 + 跑步', color: '#22D3EE' },
          { name: '力量增肌 PPL', desc: '深蹲 + 卧推 + 硬拉', color: '#FF6A3D' },
          { name: '核心塑形', desc: '悬垂举腿 + 平板支撑 + 划船', color: '#A78BFA' },
        ].map(p => (
          <div key={p.name} className="flex items-center gap-3 py-3 border-b border-white/5 last:border-0">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: p.color + '22', color: p.color }}>
              📋
            </div>
            <div className="flex-1">
              <div className="font-medium text-sm">{p.name}</div>
              <div className="text-t2 text-xs">{p.desc}</div>
            </div>
            <span className="text-t2">→</span>
          </div>
        ))}
      </div>
    </div>
  )
}
