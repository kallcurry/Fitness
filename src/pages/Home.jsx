import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getData, checkinToday, isCheckedInToday } from '../lib/storage'
import { ACTIONS, MUSCLE_COLOR } from '../data/actions'

function last7Days() {
  const arr = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    arr.push(d.toISOString().slice(0, 10))
  }
  return arr
}

export default function Home() {
  const [data, setData] = useState(getData())
  const navigate = useNavigate()
  const days = last7Days()
  const checked = isCheckedInToday()

  const today = days[6]
  const todayRec = data.checkins.find(c => c.date === today)

  // 推荐动作（按目标）
  const goalMap = {
    '减脂': ['burpee', 'run', 'kettlebell'],
    '增肌': ['squat', 'bench', 'deadlift'],
    '塑形': ['pullup', 'plank', 'chestpress'],
  }
  const recIds = goalMap[data.profile.goal] || ['squat', 'bench', 'run']
  const recs = recIds.map(id => ACTIONS.find(a => a.id === id)).filter(Boolean)

  function doCheckin() {
    checkinToday({ minutes: 30, sets: 12, kcal: 350 })
    setData(getData())
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">你好，{data.profile.name} 👋</h1>
          <p className="text-t2 text-sm">今天也要动起来</p>
        </div>
        <div className="text-4xl">{data.streak >= 10 ? '🔥' : '✨'}</div>
      </div>

      {/* 本周打卡 */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">本周打卡</h2>
          <span className="text-t2 text-xs">连续 {data.streak} 天</span>
        </div>
        <div className="flex justify-between">
          {days.map(d => {
            const rec = data.checkins.find(c => c.date === d)
            const day = new Date(d).getDate()
            const level = rec ? Math.min(3, Math.max(1, Math.round(rec.minutes / 20))) : 0
            return (
              <div key={d} className="flex flex-col items-center gap-1">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold ${
                    level === 0 ? 'bg-bg text-t2' :
                    level === 1 ? 'bg-primary/30 text-primary' :
                    level === 2 ? 'bg-primary/60 text-white' :
                    'bg-primary text-white'
                  }`}
                >
                  {day}
                </div>
                <span className="text-[10px] text-t2">{'日一二三四五六'[new Date(d).getDay()]}</span>
              </div>
            )
          })}
        </div>
        {checked ? (
          <div className="mt-3 text-center text-accent text-sm font-medium">✓ 今日已打卡</div>
        ) : (
          <button onClick={doCheckin} className="btn-primary w-full mt-3">🔥 立即打卡</button>
        )}
      </div>

      {/* 今日数据 */}
      {todayRec && (
        <div className="grid grid-cols-3 gap-2">
          <div className="card !p-3 text-center">
            <div className="text-t2 text-xs">时长</div>
            <div className="text-xl font-bold text-primary">{todayRec.minutes}<span className="text-xs">min</span></div>
          </div>
          <div className="card !p-3 text-center">
            <div className="text-t2 text-xs">组数</div>
            <div className="text-xl font-bold text-accent">{todayRec.sets}</div>
          </div>
          <div className="card !p-3 text-center">
            <div className="text-t2 text-xs">消耗</div>
            <div className="text-xl font-bold text-purple">{todayRec.kcal}<span className="text-xs">kcal</span></div>
          </div>
        </div>
      )}

      {/* 推荐训练 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold">今日推荐</h2>
          <span className="text-t2 text-xs">目标：{data.profile.goal}</span>
        </div>
        <div className="space-y-2">
          {recs.map(a => (
            <button key={a.id} onClick={() => navigate('/workout?start=' + a.id)} className="card w-full flex items-center gap-3 text-left">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-lg"
                style={{ background: (MUSCLE_COLOR[a.muscle] || '#8A93A6') + '22', color: MUSCLE_COLOR[a.muscle] }}
              >
                💪
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{a.name}</div>
                <div className="text-t2 text-xs">{a.muscle} · {a.equip} · {'★'.repeat(a.difficulty)}</div>
              </div>
              <div className="text-t2">→</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
