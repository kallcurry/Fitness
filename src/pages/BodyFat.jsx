import { useEffect, useMemo, useRef, useState } from 'react'
import {
  getData, addBodyFatRecord, deleteBodyFatRecord, compressImage,
} from '../lib/storage'

export default function BodyFat() {
  const [data, setData] = useState(getData())
  const records = useMemo(
    () => [...(data.bodyfat || [])].sort((a, b) => a.date.localeCompare(b.date)),
    [data]
  )

  const [view, setView] = useState(records.length >= 2 ? 'compare' : 'record')
  const [base, setBase] = useState(records[0]?.id || '')
  const [target, setTarget] = useState(records[records.length - 1]?.id || '')

  // 记录表单
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [weightKg, setWeightKg] = useState('')
  const [bodyFat, setBodyFat] = useState('')
  const [waistCm, setWaistCm] = useState('')
  const [photos, setPhotos] = useState([])
  const [notice, setNotice] = useState('')
  const fileRef0 = useRef(null)
  const fileRef1 = useRef(null)
  const fileRefs = [fileRef0, fileRef1]

  useEffect(() => {
    if (records.length >= 2) {
      setBase(records[0].id)
      setTarget(records[records.length - 1].id)
    }
  }, [records])

  async function onPickPhoto(idx, e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const { name, dataUrl, oversized } = await compressImage(file)
      setPhotos(ps => {
        const next = [...ps.filter((_, i) => i !== idx), null]
        next[idx] = { name, dataUrl }
        return next
      })
      setNotice(oversized ? '照片过大已自动压缩（最长边 480px，JPEG）' : '')
    } catch (err) {
      setNotice('照片处理失败：' + err.message)
    }
    e.target.value = ''
  }

  function submitRecord() {
    const w = parseFloat(weightKg)
    const bf = parseFloat(bodyFat)
    const waist = parseFloat(waistCm)
    if (!date || isNaN(w) || isNaN(bf) || isNaN(waist)) {
      setNotice('请完整填写日期、体重、体脂率、腰围')
      return
    }
    const kept = photos.filter(Boolean)
    addBodyFatRecord({ date, weightKg: w, bodyFat: bf, waistCm: waist, photos: kept })
    setWeightKg(''); setBodyFat(''); setWaistCm(''); setPhotos([null, null])
    setNotice('')
    setData(getData())
  }

  function removeRecord(id) {
    deleteBodyFatRecord(id)
    setData(getData())
  }

  const rBase = records.find(r => r.id === base)
  const rTarget = records.find(r => r.id === target)

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">⚖️ 体脂</h1>
        {records.length > 0 && (
          <div className="flex gap-1">
            {['record', 'compare', 'trend'].map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                disabled={v !== 'record' && records.length < 2}
                className={`chip ${view === v ? 'chip-on' : ''}`}
              >
                {v === 'record' ? '记录一次' : v === 'compare' ? '前后对比' : '趋势'}
              </button>
            ))}
          </div>
        )}
      </div>

      {notice && <div className="text-amber-400 text-sm">⚠️ {notice}</div>}

      {view === 'record' && (
        <div className="card space-y-3">
          <h2 className="font-semibold">记录一次</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <label className="space-y-1">
              <span className="text-t2 text-xs">日期</span>
              <input type="date" value={date} onChange={e => setDate(e.target.value)}
                className="w-full bg-bg rounded-xl px-3 py-2 text-t1" />
            </label>
            <label className="space-y-1">
              <span className="text-t2 text-xs">体重 (kg)</span>
              <input type="number" value={weightKg} onChange={e => setWeightKg(e.target.value)}
                placeholder="68.4" className="w-full bg-bg rounded-xl px-3 py-2 text-t1" />
            </label>
            <label className="space-y-1">
              <span className="text-t2 text-xs">体脂率 (%)</span>
              <input type="number" value={bodyFat} onChange={e => setBodyFat(e.target.value)}
                placeholder="18.2" className="w-full bg-bg rounded-xl px-3 py-2 text-t1" />
            </label>
            <label className="space-y-1">
              <span className="text-t2 text-xs">腰围 (cm)</span>
              <input type="number" value={waistCm} onChange={e => setWaistCm(e.target.value)}
                placeholder="79" className="w-full bg-bg rounded-xl px-3 py-2 text-t1" />
            </label>
          </div>

          <div>
            <div className="text-t2 text-xs mb-2">照片（最多 2 张，自动压缩至 480px）</div>
            <div className="grid grid-cols-2 gap-2">
              {[0, 1].map(i => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-bg">
                  {photos[i] ? (
                    <>
                      <img src={photos[i].dataUrl} alt={photos[i].name} className="w-full h-full object-cover" />
                      <button
                        onClick={() => setPhotos(ps => ps.map((p, j) => (j === i ? null : p)))}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white text-xs"
                      >✕</button>
                    </>
                  ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center gap-1 text-t2 cursor-pointer">
                      <span className="text-2xl">📷</span>
                      <span className="text-xs">上传照片</span>
                      <input ref={fileRefs[i]} type="file" accept="image/*" className="hidden"
                        onChange={e => onPickPhoto(i, e)} />
                    </label>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button className="btn-primary w-full" onClick={submitRecord}>保存记录</button>
        </div>
      )}

      {view === 'compare' && records.length >= 2 && (
        <div className="space-y-4">
          <div className="card">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <label className="space-y-1">
                <span className="text-t2 text-xs">前（基准）</span>
                <select value={base} onChange={e => setBase(e.target.value)}
                  className="w-full bg-bg rounded-xl px-3 py-2 text-t1">
                  {records.map(r => <option key={r.id} value={r.id}>{r.date}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-t2 text-xs">后（对比）</span>
                <select value={target} onChange={e => setTarget(e.target.value)}
                  className="w-full bg-bg rounded-xl px-3 py-2 text-t1">
                  {records.map(r => <option key={r.id} value={r.id}>{r.date}</option>)}
                </select>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[rBase, rTarget].map((r, i) => (
              <div key={r.id} className="card space-y-2">
                <div className="text-xs text-t2">{i === 0 ? '前 · ' : '后 · '}{r.date}</div>
                <div className="aspect-square rounded-xl bg-bg flex items-center justify-center overflow-hidden">
                  {r.photos?.[0]
                    ? <img src={r.photos[0].dataUrl} alt={r.photos[0].name} className="w-full h-full object-contain" />
                    : <span className="text-t2 text-3xl">📷</span>}
                </div>
                <div className="text-xs text-t2">
                  {r.weightKg}kg · {r.bodyFat}% · 腰围 {r.waistCm}cm
                </div>
              </div>
            ))}
          </div>

          {rBase && rTarget && (
            <div className="card">
              <h2 className="font-semibold mb-2">数据对比</h2>
              <div className="grid grid-cols-4 text-sm">
                <div className="text-t2" />
                <div className="text-t2">{rBase.date}</div>
                <div className="text-t2">{rTarget.date}</div>
                <div className="text-t2">变化</div>
                {[
                  ['体重 (kg)', rBase.weightKg, rTarget.weightKg, 'lower'],
                  ['体脂率 (%)', rBase.bodyFat, rTarget.bodyFat, 'lower'],
                  ['腰围 (cm)', rBase.waistCm, rTarget.waistCm, 'lower'],
                ].map(([label, a, b, betterWhen]) => {
                  const d = +(b - a).toFixed(1)
                  const improved = betterWhen === 'lower' ? d < 0 : d > 0
                  const flat = d === 0
                  return (
                    <FragmentRow key={label} label={label} a={a} b={b} d={d}
                      color={flat ? 'text-t2' : improved ? 'text-emerald-400' : 'text-red-400'}
                      symbol={flat ? '—' : improved ? '↓ 改善' : '↑ 恶化'} />
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'trend' && records.length >= 2 && (
        <div className="card">
          <h2 className="font-semibold mb-2">趋势</h2>
          <TrendChart records={records} />
        </div>
      )}

      {records.length > 0 && (
        <div className="card">
          <h2 className="font-semibold mb-2">历史记录（{records.length}）</h2>
          <div className="space-y-2">
            {records.map(r => (
              <div key={r.id} className="flex items-center justify-between text-sm py-1.5 border-b border-white/5 last:border-0">
                <span>{r.date}</span>
                <span className="text-t2">{r.weightKg}kg · {r.bodyFat}% · {r.waistCm}cm{r.photos?.length ? ` · ${r.photos.length} 照` : ''}</span>
                <button onClick={() => removeRecord(r.id)} className="text-red-400 text-xs px-2">删除</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {records.length === 0 && (
        <div className="card text-center text-t2 text-sm py-8">
          还没有体脂记录，先点「记录一次」添加吧 📷
        </div>
      )}
    </div>
  )
}

function FragmentRow({ label, a, b, d, color, symbol }) {
  return (
    <>
      <div className="py-2 border-b border-white/5">{label}</div>
      <div className="py-2 border-b border-white/5">{a}</div>
      <div className="py-2 border-b border-white/5">{b}</div>
      <div className={`py-2 border-b border-white/5 font-semibold ${color}`}>
        {d > 0 ? '+' : ''}{d} {symbol}
      </div>
    </>
  )
}

// 纯 SVG 折线图：体重（橙）+ 体脂率（蓝）
function TrendChart({ records }) {
  const W = 340
  const H = 220
  const pad = { l: 36, r: 36, t: 14, b: 28 }
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b

  const xAt = i => records.length === 1 ? pad.l + iw / 2 : pad.l + (i / (records.length - 1)) * iw

  function scaleLine(key) {
    const vals = records.map(r => r[key])
    let lo = Math.min(...vals)
    let hi = Math.max(...vals)
    if (lo === hi) { lo -= 1; hi += 1 }
    const pad2 = (hi - lo) * 0.15
    lo -= pad2; hi += pad2
    const y = v => pad.t + (1 - (v - lo) / (hi - lo)) * ih
    return { y, lo, hi }
  }

  const wScale = scaleLine('weightKg')
  const fScale = scaleLine('bodyFat')

  const path = (key, scale) => records
    .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${scale.y(r[key]).toFixed(1)}`)
    .join(' ')

  const xTicks = records
    .map((r, i) => ({ i, x: xAt(i), label: r.date.slice(5) }))
    .filter((_, i) => records.length <= 6 || i % Math.ceil(records.length / 6) === 0)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <line x1={pad.l} y1={pad.t} x2={pad.l} y2={pad.t + ih} stroke="#2A3350" strokeWidth="1" />
      <line x1={pad.l + iw} y1={pad.t} x2={pad.l + iw} y2={pad.t + ih} stroke="#2A3350" strokeWidth="1" />
      <line x1={pad.l} y1={pad.t + ih} x2={pad.l + iw} y2={pad.t + ih} stroke="#2A3350" strokeWidth="1" />
      <text x={pad.l} y={pad.t - 3} fontSize="9" fill="#8A93A6">{wScale.lo.toFixed(1)}</text>
      <text x={pad.l} y={pad.t + ih + 10} fontSize="9" fill="#8A93A6">{wScale.hi.toFixed(1)}</text>
      <text x={W - pad.r} y={pad.t - 3} fontSize="9" fill="#8A93A6" textAnchor="end">{fScale.hi.toFixed(1)}%</text>
      <text x={W - pad.r} y={pad.t + ih + 10} fontSize="9" fill="#8A93A6" textAnchor="end">{fScale.lo.toFixed(1)}%</text>
      {xTicks.map(t => (
        <text key={t.i} x={t.x} y={pad.t + ih + 18} fontSize="9" fill="#8A93A6" textAnchor="middle">{t.label}</text>
      ))}
      <path d={path('weightKg', wScale)} fill="none" stroke="#FF6A3D" strokeWidth="2" />
      <path d={path('bodyFat', fScale)} fill="none" stroke="#60A5FA" strokeWidth="2" />
      {records.map((r, i) => (
        <circle key={'w' + i} cx={xAt(i)} cy={wScale.y(r.weightKg)} r="3" fill="#FF6A3D" />
      ))}
      {records.map((r, i) => (
        <circle key={'f' + i} cx={xAt(i)} cy={fScale.y(r.bodyFat)} r="3" fill="#60A5FA" />
      ))}
      <text x={pad.l} y={H - 4} fontSize="9" fill="#FF6A3D">● 体重 (kg)</text>
      <text x={pad.l + 84} y={H - 4} fontSize="9" fill="#60A5FA">● 体脂率 (%)</text>
    </svg>
  )
}
