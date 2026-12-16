/**
 * 动作教学视频源（V2.0）
 * 说明：暂无现成的公开健身教学 mp4 源，此处使用永久可访问的 CC 样片
 * （MDN / W3C test media）作为占位，后续可替换为实拍视频。
 * 字段：{ actionId, title, url, poster?, duration: 'xx:xx', notes: '要点说明' }
 */

const MDN_FLOWER = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
const W3C_MOVIE_300 = 'https://media.w3.org/2010/05/video/movie_300.mp4'
const W3S_BBB = 'https://www.w3schools.com/html/mov_bbb.mp4'

const PLACEHOLDER = '教学视频占位（可替换为实拍）'

export const VIDEOS = [
  {
    actionId: 'squat',
    title: '杠铃深蹲 · 标准动作演示',
    url: MDN_FLOWER,
    duration: '00:57',
    notes: '背杆置于斜方肌上，挺胸 / 膝盖方向对准第二脚趾 / 蹲至大腿平行或更低 / 起立时核心收紧，避免腰部拱起',
  },
  {
    actionId: 'deadlift',
    title: '传统硬拉 · 髋铰链演示',
    url: W3C_MOVIE_300,
    duration: '05:00',
    notes: '髋铰链启动而非深蹲 / 全程背部中立位 / 杠铃贴腿拉起 / 拉起前吸气屏息',
  },
  {
    actionId: 'bench',
    title: '杠铃卧推 · 触胸位置演示',
    url: W3S_BBB,
    duration: '00:10',
    notes: '肩胛骨后收下沉 / 双脚踩实地面 / 杠铃触胸下沿 / 推起呼气、下放吸气',
  },
  {
    actionId: 'latpulldown',
    title: '高位下拉 · 肘部轨迹演示',
    url: MDN_FLOWER,
    duration: '00:57',
    notes: '身体微后倾 15° / 肘部引向身体两侧 / 顶峰挤压背阔肌 / 避免大幅前倾借力',
  },
  {
    actionId: 'pullup',
    title: '引体向上 · 全程幅度演示',
    url: W3C_MOVIE_300,
    duration: '05:00',
    notes: '全程核心收紧 / 拉起呼气、下放吸气 / 下放至手臂完全伸直 / 避免摆动借力',
  },
  {
    actionId: 'pushup',
    title: '俯卧撑 · 直线体态演示',
    url: W3S_BBB,
    duration: '00:10',
    notes: '头到脚跟一条直线 / 肘部与躯干约 45° / 下放至胸部接近地面 / 撑起呼气、下放吸气',
  },
  {
    actionId: 'plank',
    title: '平板支撑 · 稳定位演示',
    url: MDN_FLOWER,
    duration: '00:57',
    notes: '臀部与膝盖同高 / 不塌腰不撅臀 / 腹部持续收紧 / 全程呼吸不停止',
  },
  {
    actionId: 'curl',
    title: '哑铃弯举 · 肘部固定演示',
    url: W3C_MOVIE_300,
    duration: '05:00',
    notes: '肘部固定贴身 / 顶峰收缩肱二头肌 / 避免身体前后摆动 / 弯起呼气、下放吸气',
  },
  {
    actionId: 'ropepress',
    title: '绳索下压 · 末端分叉演示',
    url: W3S_BBB,
    duration: '00:10',
    notes: '大臂垂直固定 / 末端两手分开 / 身体保持稳定 / 下压呼气、还原吸气',
  },
  {
    actionId: 'legpress',
    title: '腿举机 · 回收角度演示',
    url: MDN_FLOWER,
    duration: '00:57',
    notes: '背部贴紧靠背 / 蹬至膝盖接近伸直 / 回收至 90° / 避免膝盖完全锁死',
  },
  {
    actionId: 'kettlebell',
    title: '壶铃摇摆 · 髋部发力演示',
    url: W3C_MOVIE_300,
    duration: '05:00',
    notes: '髋铰链发力而非弯举 / 顶峰臀部收紧 / 壶铃高度至胸口 / 甩起呼气、回收吸气',
  },
  {
    actionId: 'bandrow',
    title: '弹力带划船 · 划船轨迹演示',
    url: W3S_BBB,
    duration: '00:10',
    notes: '挺胸直立 / 肘部贴身体划向腰部 / 顶峰挤压背肌 / 划起呼气、还原吸气',
  },
  {
    actionId: 'burpee',
    title: '波比跳 · 连贯节奏演示',
    url: MDN_FLOWER,
    duration: '00:57',
    notes: '全程节奏连贯 / 落地屈膝缓冲 / 可根据能力跳过俯卧撑 / 起跳呼气',
  },
  {
    actionId: 'run',
    title: '跑步（有氧）· 姿态节奏演示',
    url: W3C_MOVIE_300,
    duration: '05:00',
    notes: '心率区间 60-80% 最大心率 / 落地脚跟或全脚掌均可 / 保持核心收紧 / 鼻吸口呼',
  },
  {
    actionId: 'chestpress',
    title: '坐姿推胸机 · 握位演示',
    url: W3S_BBB,
    duration: '00:10',
    notes: '靠背贴合 / 握位与肩同宽 / 顶峰停留 1 秒 / 推起呼气、还原吸气',
  },
  {
    actionId: 'barrow',
    title: '杠铃俯身划船 · 躯干角度演示',
    url: MDN_FLOWER,
    duration: '00:57',
    notes: '躯干前倾 45-60° / 肘部向后划 / 全程背部平直 / 划起呼气、下放吸气',
  },
  {
    actionId: 'lunge',
    title: '箭步蹲 · 下蹲深度演示',
    url: W3C_MOVIE_300,
    duration: '05:00',
    notes: '前腿膝不超过脚尖 / 后膝接近触地 / 躯干保持直立 / 下蹲呼气、起身吸气',
  },
  {
    actionId: 'ohp',
    title: '杠铃过头推举 · 轨迹演示',
    url: W3S_BBB,
    duration: '00:10',
    notes: '核心与臀肌收紧 / 杠铃轨迹过面部 / 全程不要拱腰 / 推起呼气、下放吸气',
  },
  {
    actionId: 'hangleg',
    title: '悬垂举腿 · 骨盆启动演示',
    url: MDN_FLOWER,
    duration: '00:57',
    notes: '骨盆后倾启动 / 抬腿至水平 / 避免摆动 / 抬起呼气、下放吸气',
  },
]

// 标注：以上视频源均为 CC 样片占位
VIDEOS.forEach(v => {
  v.poster = PLACEHOLDER
})

export function getVideos(actionId) {
  return VIDEOS.filter(v => v.actionId === actionId)
}
