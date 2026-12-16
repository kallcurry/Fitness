import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { getData } from '../lib/storage'
import { ACTIONS } from '../data/actions'

export default function Progress() {
  const [data] = useState(getData())

  // 体重/体脂曲线（模拟最近 8 周）
  const bodyTrend = []
  for (let i = 7; i >= 0; i--) {
    bodyTrend.push({
      week: 'W' + (8 - i),
      weight: +(data.profile.weight + i * 0.4).toFixed(1),
      bodyFat: +(data.profile.bodyFat + i * 0.5).toFixed(1),
    })
  }

  // 本周训练量
  const week = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const date = d.toISOString().slice(0, 10)
    const rec = data.checkins.find(c => c.date === date)
    week.push({
      day: '日一二三四五六'[d.getDay()],
      minutes: rec ? rec.minutes : 0,
      kcal: rec ? rec.kcal : 0,
    })
  }

  // 最近训练记录
  const recent = data.sessions.slice(-5).reverse()
    .map(s => ({ ...s, action: ACTIONS.find(a => a.id === s.actionId) }))
    .filter(s => s.action)

  const badges = [
    { icon: '🔥', name: '连续打卡', desc: data.streak + ' 天' },
    { icon: '💪', name: '总训练', desc: data.sessions.length + ' 次' },
    { icon: '📈', name: '体重下降', desc: (bodyTrend[7].weight - bodyTrend[0].weight).toFixed(1) + ' kg' },
    { icon: '🎯', name: '目标', desc: data.profile.goal },
  ]

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-bold">进度</h1>

      {/* 徽章 */}
      <div className="grid grid-cols-4 gap-2">
        {badges.map(b => (
          <div key={b.name} className="card !p-3 text-center">
            <div className="text-2xl">{b.icon}</div>
            <div className="text-[10px] text-t2 mt-1">{b.name}</div>
            <div className="text-xs font-bold text-primary">{b.desc}</div>
          </div>
        ))}
      </div>

      {/* 体重体脂曲线 */}
      <div className="card">
        <h2 className="font-semibold mb-3">体重 / 体脂趋势</h2>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={bodyTrend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="week" stroke="#8A93A6" fontSize={10} />
              <YAxis stroke="#8A93A6" fontSize={10} />
              <Tooltip contentStyle={{ background: '#151B2E', border: 'none', borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="weight" stroke="#FF6A3D" strokeWidth={2} dot={false} name="体重(kg)" />
              <Line type="monotone" dataKey="bodyFat" stroke="#22D3EE" strokeWidth={2} dot={false} name="体脂(%)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 本周训练量 */}
      <div className="card">
        <h2 className="font-semibold mb-3">本周训练</h2>
        <div className="flex items-end gap-2 h-24">
          {week.map(w => (
            <div key={w.day} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full rounded-t-lg transition-all"
                style={{
                  height: Math.max(4, (w.minutes / 45) * 80),
                  background: w.minutes > 0 ? '#FF6A3D' : '#1E293B',
                }}
              />
              <span className="text-[10px] text-t2">{w.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 最近训练 */}
      <div className="card">
        <h2 className="font-semibold mb-2">最近训练</h2>
        {recent.length === 0 && <div className="text-t2 text-sm py-4 text-center">暂无训练记录，去训练页开始吧</div>}
        {recent.map(s => (
          <div key={s.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 text-sm">
            <div>
              <div className="font-medium">{s.action.name}</div>
              <div className="text-t2 text-xs">{s.date}</div>
            </div>
            <div className="text-t2 text-xs">
              {s.sets.length} 组 · {s.sets.reduce((a, b) => a + b.reps, 0)} 次
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
