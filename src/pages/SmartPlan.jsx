import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getData, updateData } from '../lib/storage'
import { MUSCLE_COLOR } from '../data/actions'
import { generatePlan, getRpeHint, TEMPLATES } from '../data/plans'

const GOALS = ['减脂', '增肌', '塑形']
const LEVELS = ['新手', '进阶', '高阶']
const GOAL_ICON = { 减脂: '🏃', 增肌: '💪', 塑形: '✨' }

export default function SmartPlan() {
  const navigate = useNavigate()
  const data = getData()
  const [goal, setGoal] = useState(GOALS.includes(data.profile.goal) ? data.profile.goal : '增肌')
  const [level, setLevel] = useState('进阶')
  const [days, setDays] = useState(3)
  const [plan, setPlan] = useState(data.plan?.days ? data.plan : null)
  const [saved, setSaved] = useState(!!(data.plan && data.plan.days))

  const tplLabel = plan ? TEMPLATES[plan.template]?.label : null

  function doGenerate() {
    setPlan(generatePlan(goal, level, days))
    setSaved(false)
  }

  function doSave() {
    if (!plan) return
    updateData(d => { d.plan = plan; return d })
    setSaved(true)
  }

  function doLoad() {
    const d = getData()
    setPlan(d.plan?.days ? d.plan : null)
    if (d.plan?.params) {
      setGoal(d.plan.params.goal || '增肌')
      setLevel(d.plan.params.level || '进阶')
      setDays(d.plan.params.daysPerWeek || 3)
      setSaved(true)
    }
  }

  return (
    <div className="p-4 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">智能计划 📋</h1>
        <p className="text-t2 text-sm">根据目标与经验，为你生成一周训练计划</p>
      </div>

      {/* 输入区 */}
      <div className="card space-y-4">
        <div>
          <div className="text-t2 text-xs mb-2">训练目标</div>
          <div className="grid grid-cols-3 gap-2">
            {GOALS.map(g => (
              <button
                key={g}
                onClick={() => setGoal(g)}
                className={`rounded-xl py-3 flex flex-col items-center gap-1 transition-colors ${
                  goal === g ? 'bg-primary text-white' : 'bg-bg text-t2'
                }`}
              >
                <span className="text-xl">{GOAL_ICON[g]}</span>
                <span className="text-sm font-medium">{g}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-t2 text-xs mb-2">经验等级</div>
          <div className="flex gap-2">
            {LEVELS.map(l => (
              <button key={l} onClick={() => setLevel(l)} className={`chip flex-1 !py-2 text-center ${level === l ? 'chip-on' : ''}`}>{l}</button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-t2 text-xs">每周训练天数</span>
            <span className="text-primary font-semibold text-sm">{days} 天</span>
          </div>
          <input
            type="range"
            min={3}
            max={5}
            step={1}
            value={days}
            onChange={e => setDays(parseInt(e.target.value, 10))}
            className="w-full accent-[#FF6A3D]"
          />
          <div className="flex justify-between text-[10px] text-t2 mt-1">
            {[3, 4, 5].map(d => <span key={d}>{d} 天</span>)}
          </div>
        </div>

        <button onClick={doGenerate} className="btn-primary w-full">
          {saved ? '🔄 重新生成' : '⚡ 生成计划'}
        </button>
      </div>

      {/* 周计划 */}
      {plan ? (
        <>
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <span className="font-semibold">本周计划</span>
              <span className="text-t2 ml-2 text-xs">{tplLabel} · {plan.params?.goal} · {plan.params?.level}</span>
            </div>
            <div className="flex gap-2">
              {saved && <button onClick={doLoad} className="text-accent text-xs px-2 py-1 rounded-lg bg-bg">重新加载</button>}
              <button onClick={doSave} className={`text-xs px-3 py-1.5 rounded-lg ${saved ? 'text-t2 bg-bg' : 'bg-primary text-white'}`}>
                {saved ? '已保存 ✓' : '💾 保存计划'}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {plan.days.map((d, i) => (
              <div key={i} className="card">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-semibold">{d.day} · {d.title}</div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-primary/15 text-primary">{d.focus}</span>
                </div>
                {d.hiit && (
                  <div className="text-accent text-xs mb-2">⏱ {d.hiit.work}s 做 / {d.hiit.rest}s 休 循环</div>
                )}
                <div className="space-y-1.5">
                  {d.actions.map(a => {
                    const hint = getRpeHint(a.id, data.sessions)
                    const color = MUSCLE_COLOR[a.muscle] || '#8A93A6'
                    return (
                      <div key={a.id}>
                        <button
                          onClick={() => navigate('/action/' + a.id)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-bg text-left active:scale-[0.99] transition-transform"
                        >
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                          <span className="flex-1 font-medium text-sm truncate">{a.name}</span>
                          <span className="text-t2 text-xs shrink-0">
                            {a.isDuration ? `${a.sets}×${a.reps}` : `${a.sets} × ${a.reps}${a.unit}`}{a.isDuration ? '' : ''}
                          </span>
                          <span className="text-t2 text-[10px] shrink-0">休{a.rest}s</span>
                        </button>
                        {hint && (
                          <div className="text-accent text-[11px] mt-0.5 ml-5">{hint}</div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="text-t2 text-xs text-center pt-2">
            计划会根据你的进度动态调整（V1.2）
          </div>
        </>
      ) : (
        <div className="card text-center py-8">
          <div className="text-3xl mb-2">📋</div>
          <p className="text-t2 text-sm">设置目标后点击「生成计划」<br />为你定制一周训练安排</p>
        </div>
      )}
    </div>
  )
}
