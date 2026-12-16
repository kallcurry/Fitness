import { useState, useRef } from 'react'

/**
 * 教学视频播放器：
 *  - <video>（controls / playsInline / preload=metadata）
 *  - 自定义橙色进度条（onTimeUpdate 驱动）
 *  - "要点"折叠列表（notes 按 / 拆行）
 * compact: true 时用于 Workout 页的"看教学"小窗（视频高度约 160px）
 */
export default function VideoPlayer({ video, compact = false }) {
  const [progress, setProgress] = useState(0)
  const [notesOpen, setNotesOpen] = useState(!compact)
  const videoRef = useRef(null)

  const notes = (video.notes || '')
    .split('/')
    .map(s => s.trim())
    .filter(Boolean)

  function onTimeUpdate(e) {
    const v = e.target
    if (v.duration) setProgress(v.currentTime / v.duration)
  }

  function onSeek(e) {
    const v = videoRef.current
    if (!v || !v.duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    v.currentTime = ratio * v.duration
  }

  if (!video) {
    return (
      <div className="rounded-2xl bg-bg p-4 text-t2 text-sm text-center">
        该动作教学视频即将上线
      </div>
    )
  }

  const heightCls = compact ? 'h-40' : 'aspect-video'

  return (
    <div className="card space-y-3">
      {!compact && (
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm truncate">{video.title}</h2>
          <span className="text-t2 text-xs shrink-0">{video.duration}</span>
        </div>
      )}

      <div className="relative rounded-xl overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={video.url}
          controls
          playsInline
          preload="metadata"
          onTimeUpdate={onTimeUpdate}
          onLoadedMetadata={onTimeUpdate}
          className={`w-full ${heightCls} object-contain`}
        />
        {/* 自定义橙色进度条（覆盖默认控件下方） */}
        <div
          className="absolute bottom-0 left-0 right-0 h-2.5 bg-white/15 cursor-pointer"
          onClick={onSeek}
        >
          <div
            className="h-full bg-primary"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      {video.poster && (
        <div className="text-t2 text-xs">{video.poster}</div>
      )}

      {notes.length > 0 && (
        <div>
          <button
            className="flex items-center gap-1 text-accent text-sm"
            onClick={() => setNotesOpen(o => !o)}
          >
            <span>{notesOpen ? '▾' : '▸'}</span> 动作要点
            <span className="text-t2 text-xs ml-1">{notes.length} 条</span>
          </button>
          {notesOpen && (
            <ul className="mt-2 space-y-1.5 text-sm">
              {notes.map((n, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-accent shrink-0">•</span>
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
