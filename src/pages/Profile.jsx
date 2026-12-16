import { useState } from 'react'
import { getData, updateProfile } from '../lib/storage'

const GOALS = ['减脂', '增肌', '塑形']

export default function Profile() {
  const [data, setData] = useState(getData())
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(data.profile)

  function save() {
    updateProfile(form)
    setData(getData())
    setEditing(false)
  }

  function setField(key, val) {
    setForm(f => ({ ...f, [key]: val }))
  }

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-bold">我的</h1>

      {/* 头部卡片 */}
      <div className="card flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-3xl">
          {data.profile.goal === '减脂' ? '🏃' : data.profile.goal === '增肌' ? '💪' : '✨'}
        </div>
        <div>
          <div className="text-lg font-bold">{data.profile.name}</div>
          <div className="text-t2 text-sm">目标：{data.profile.goal}</div>
          <div className="text-primary text-xs mt-1">连续打卡 {data.streak} 天 🔥</div>
        </div>
      </div>

      {/* 身体数据 */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">身体数据</h2>
          {!editing && <button onClick={() => { setForm(data.profile); setEditing(true) }} className="text-accent text-xs">编辑</button>}
        </div>

        {editing ? (
          <div className="space-y-3">
            {[
              { key: 'weight', label: '体重 (kg)', type: 'number', step: 0.1 },
              { key: 'bodyFat', label: '体脂率 (%)', type: 'number', step: 0.1 },
              { key: 'waist', label: '腰围 (cm)', type: 'number', step: 1 },
              { key: 'heightCm', label: '身高 (cm)', type: 'number', step: 1 },
            ].map(f => (
              <div key={f.key} className="flex items-center justify-between">
                <span className="text-t2 text-sm">{f.label}</span>
                <input
                  type={f.type}
                  step={f.step}
                  value={form[f.key]}
                  onChange={e => setField(f.key, parseFloat(e.target.value) || 0)}
                  className="w-20 bg-bg rounded-lg px-3 py-2 text-right text-sm outline-none"
                />
              </div>
            ))}
            <div className="flex items-center justify-between">
              <span className="text-t2 text-sm">目标</span>
              <div className="flex gap-1">
                {GOALS.map(g => (
                  <button key={g} onClick={() => setField('goal', g)} className={`chip ${form.goal === g ? 'chip-on' : ''}`}>{g}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button onClick={() => setEditing(false)} className="btn-ghost">取消</button>
              <button onClick={save} className="btn-primary">保存</button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: '体重', val: data.profile.weight, unit: 'kg', color: '#FF6A3D' },
              { label: '体脂', val: data.profile.bodyFat, unit: '%', color: '#22D3EE' },
              { label: '腰围', val: data.profile.waist, unit: 'cm', color: '#A78BFA' },
              { label: '身高', val: data.profile.heightCm, unit: 'cm', color: '#34D399' },
            ].map(f => (
              <div key={f.label}>
                <div className="text-t2 text-xs">{f.label}</div>
                <div className="text-xl font-bold" style={{ color: f.color }}>
                  {f.val}<span className="text-xs"> {f.unit}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 数据概览 */}
      <div className="grid grid-cols-3 gap-2">
        <div className="card !p-3 text-center">
          <div className="text-t2 text-xs">训练次数</div>
          <div className="text-xl font-bold text-primary">{data.sessions.length}</div>
        </div>
        <div className="card !p-3 text-center">
          <div className="text-t2 text-xs">打卡天数</div>
          <div className="text-xl font-bold text-accent">{data.checkins.length}</div>
        </div>
        <div className="card !p-3 text-center">
          <div className="text-t2 text-xs">连续天数</div>
          <div className="text-xl font-bold text-purple">{data.streak}</div>
        </div>
      </div>

      {/* 设置 */}
      <div className="card">
        <h2 className="font-semibold mb-2">设置</h2>
        {[
          { icon: '🎯', label: '训练目标', sub: data.profile.goal },
          { icon: '📊', label: '数据导出', sub: 'CSV / JSON' },
          { icon: '🔗', label: 'MediaPipe 纠错', sub: 'V1.1 待接入' },
          { icon: 'ℹ️', label: '关于 PULSE', sub: 'v0.1 MVP' },
        ].map(s => (
          <div key={s.label} className="flex items-center gap-3 py-3 border-b border-white/5 last:border-0">
            <div className="text-xl">{s.icon}</div>
            <div className="flex-1">
              <div className="text-sm font-medium">{s.label}</div>
              <div className="text-t2 text-xs">{s.sub}</div>
            </div>
            <span className="text-t2">→</span>
          </div>
        ))}
      </div>
    </div>
  )
}
