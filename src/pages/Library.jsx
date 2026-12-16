import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ACTIONS, MUSCLES, EQUIPS, MUSCLE_COLOR } from '../data/actions'

export default function Library() {
  const [muscle, setMuscle] = useState('全部')
  const [equip, setEquip] = useState('全部')
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const filtered = ACTIONS.filter(a => {
    if (muscle !== '全部' && a.muscle !== muscle) return false
    if (equip !== '全部' && a.equip !== equip) return false
    if (search && !a.name.toLowerCase().includes(search.toLowerCase()) && !a.en.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-bold">动作库</h1>

      {/* 搜索 */}
      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="🔍 搜索动作..."
        className="w-full bg-card rounded-xl px-4 py-3 text-sm outline-none placeholder:text-t2"
      />

      {/* 肌群筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {MUSCLES.map(m => (
          <button key={m} onClick={() => setMuscle(m)} className={`chip ${muscle === m ? 'chip-on' : ''}`}>{m}</button>
        ))}
      </div>

      {/* 器械筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {EQUIPS.map(e => (
          <button key={e} onClick={() => setEquip(e)} className={`chip ${equip === e ? 'chip-on' : ''}`}>{e}</button>
        ))}
      </div>

      <div className="text-t2 text-xs">共 {filtered.length} 个动作</div>

      {/* 列表 */}
      <div className="space-y-2">
        {filtered.map(a => (
          <button key={a.id} onClick={() => navigate('/action/' + a.id)} className="card w-full flex items-center gap-3 text-left">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-lg shrink-0"
              style={{ background: (MUSCLE_COLOR[a.muscle] || '#8A93A6') + '22', color: MUSCLE_COLOR[a.muscle] }}
            >
              💪
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{a.name}</div>
              <div className="text-t2 text-xs truncate">{a.en} · {a.equip}</div>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: (MUSCLE_COLOR[a.muscle] || '#8A93A6') + '22', color: MUSCLE_COLOR[a.muscle] }}>
                {a.muscle}
              </span>
              <span className="text-amber-400 text-xs">{'★'.repeat(a.difficulty)}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
