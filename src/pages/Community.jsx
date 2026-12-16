import { useEffect, useState } from 'react'
import {
  getData, seedCommunity,
  addCommunityPost, toggleCommunityPostLike, addCommunityComment,
  compressImage, COMMUNITY_POST_LIMIT,
} from '../lib/storage'

export default function Community() {
  const [data, setData] = useState(getData())
  const posts = data.community?.posts || []
  const profileName = data.profile?.name || '匿名'

  // 首次进入 seed 示例帖
  useEffect(() => {
    if (!posts.length) {
      seedCommunity()
      setData(getData())
    }
  }, [posts.length])

  // 发帖表单
  const [writing, setWriting] = useState(false)
  const [pTitle, setPTitle] = useState('')
  const [pContent, setPContent] = useState('')
  const [pPhoto, setPPhoto] = useState(null)
  const [pNotice, setPNotice] = useState('')

  const overLimit = posts.length >= COMMUNITY_POST_LIMIT && !posts.some(p => p.id === 'overflow')
  const hasOverflow = posts.some(p => p.id === 'overflow')

  async function onPick(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const { name, dataUrl, oversized } = await compressImage(file)
      setPPhoto({ name, dataUrl })
      setPNotice(oversized ? '照片过大已自动压缩（最长边 480px，JPEG）' : '')
    } catch (err) {
      setPNotice('照片处理失败：' + err.message)
    }
    e.target.value = ''
  }

  function publish() {
    if (!pTitle.trim() || !pContent.trim()) {
      setPNotice('标题和内容不能为空')
      return
    }
    addCommunityPost(
      { title: pTitle.trim(), content: pContent.trim(), photos: pPhoto ? [pPhoto] : [] },
      profileName
    )
    setWriting(false)
    setPTitle(''); setPContent(''); setPPhoto(null); setPNotice('')
    setData(getData())
  }

  function like(postId) {
    toggleCommunityPostLike(postId)
    setData(getData())
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">💬 社区</h1>
        {!hasOverflow && (
          <button
            className={writing ? 'btn-ghost text-sm' : 'btn-primary text-sm px-4 py-2 rounded-xl'}
            onClick={() => setWriting(o => !o)}
            disabled={overLimit}
          >
            {writing ? '收起' : '✍️ 写帖子'}
          </button>
        )}
      </div>

      {overLimit && !hasOverflow && (
        <div className="text-amber-400 text-sm">⚠️ 帖子已达 {COMMUNITY_POST_LIMIT} 条上限，请删除旧帖后再发布</div>
      )}
      {hasOverflow && (
        <div className="card text-amber-400 text-sm">
          ⚠️ 帖子列表上限 {COMMUNITY_POST_LIMIT} 条，新帖被拒。请先在下方删除旧帖。
        </div>
      )}

      {writing && (
        <div className="card space-y-3">
          <h2 className="font-semibold">发布新帖（{profileName}）</h2>
          {pNotice && <div className="text-amber-400 text-sm">⚠️ {pNotice}</div>}
          <input
            value={pTitle}
            onChange={e => setPTitle(e.target.value)}
            placeholder="标题，如：卧推破瓶颈了"
            className="w-full bg-bg rounded-xl px-3 py-2 text-sm text-t1"
          />
          <textarea
            value={pContent}
            onChange={e => setPContent(e.target.value)}
            placeholder="说点什么…"
            rows={4}
            className="w-full bg-bg rounded-xl px-3 py-2 text-sm text-t1 resize-none"
          />
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-t2 text-sm cursor-pointer">
              {pPhoto
                ? <img src={pPhoto.dataUrl} alt={pPhoto.name} className="w-10 h-10 rounded-lg object-cover" />
                : <span className="w-10 h-10 rounded-lg bg-bg flex items-center justify-center text-xl">📷</span>}
              <input type="file" accept="image/*" className="hidden" onChange={onPick} />
              <span>{pPhoto ? '换图' : '附图（可选）'}</span>
            </label>
            {pPhoto && (
              <button onClick={() => setPPhoto(null)} className="text-red-400 text-xs">移除</button>
            )}
          </div>
          <button className="btn-primary w-full" onClick={publish}>发布</button>
        </div>
      )}

      <div className="space-y-3">
        {posts.map(p => (
          <PostCard key={p.id} post={p} profileName={profileName}
            onLike={() => like(p.id)}
            onComment={text => { addCommunityComment(p.id, text, profileName); setData(getData()) }} />
        ))}
      </div>

      {posts.length === 0 && (
        <div className="card text-center text-t2 text-sm py-8">还没有帖子，点「写帖子」开第一帖吧 💬</div>
      )}
    </div>
  )
}

function PostCard({ post, profileName, onLike, onComment }) {
  const [expanded, setExpanded] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [draft, setDraft] = useState('')

  const long = post.content.length > 72

  function sendComment() {
    const t = draft.trim()
    if (!t) return
    onComment(t)
    setDraft('')
  }

  return (
    <div className="card space-y-3">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-2xl">{post.avatarEmoji || '💪'}</span>
        <span className="font-semibold">{post.author}</span>
        <span className="text-t2 text-xs">{post.date ? new Date(post.date).toLocaleDateString('zh-CN') : ''}</span>
      </div>

      <h3 className="font-semibold">{post.title}</h3>

      <p className={`text-sm text-t2 ${expanded ? '' : 'line-clamp-2'}`}>{post.content}</p>

      {long && (
        <button onClick={() => setExpanded(o => !o)} className="text-accent text-xs">
          {expanded ? '收起' : '展开全文'}
        </button>
      )}

      {post.photos?.length > 0 && (
        <div className="grid grid-cols-1 gap-2">
          {post.photos.map((ph, i) => (
            <img key={i} src={ph.dataUrl || ph} alt={ph.name || `图片${i + 1}`}
              className="rounded-xl max-h-56 w-full object-contain bg-bg" />
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 text-sm">
        <button
          onClick={onLike}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition ${
            post.likedByMe ? 'bg-primary/15 text-primary' : 'text-t2 hover:text-t1'
          }`}
        >
          {post.likedByMe ? '❤️' : '🤍'} {post.likes}
        </button>
        <button
          onClick={() => setCommentsOpen(o => !o)}
          className="text-t2 hover:text-t1 px-3 py-1.5 rounded-xl"
        >
          💬 {post.comments?.length || 0}
        </button>
      </div>

      {commentsOpen && (
        <div className="space-y-2 pt-2 border-t border-white/10">
          {(post.comments || []).map(c => (
            <div key={c.id} className="flex items-start gap-2 text-sm">
              <span className="text-xl">{c.avatarEmoji || '💪'}</span>
              <div>
                <div className="text-t2 text-xs">{c.author} · {c.date}</div>
                <div className="text-t1">{c.text}</div>
              </div>
            </div>
          ))}
          <div className="flex gap-2 pt-1">
            <input
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendComment()}
              placeholder={`以 ${profileName} 的身份回复…`}
              className="flex-1 bg-bg rounded-xl px-3 py-2 text-sm text-t1"
            />
            <button onClick={sendComment} className="btn-primary text-sm px-4">发送</button>
          </div>
        </div>
      )}
    </div>
  )
}
