export const MUSCLE_COLOR = {
  胸: '#F87171',
  背: '#60A5FA',
  腿: '#34D399',
  肩: '#FF6A3D',
  臂: '#FBBF24',
  核心: '#A78BFA',
  有氧: '#22D3EE',
}

export const ACTIONS = [
  {id:'squat',name:'杠铃深蹲',en:'Barbell Back Squat',muscle:'腿',equip:'杠铃',difficulty:4,sets:'3-5 × 6-12',breath:'下蹲呼气 / 站起吸气',tips:['背杆置于斜方肌上，挺胸','膝盖方向对准第二脚趾','蹲至大腿平行或更低'],mistakes:['膝盖内扣','腰背弓起（圆背）','蹲深度不足']},
  {id:'deadlift',name:'传统硬拉',en:'Conventional Deadlift',muscle:'背',equip:'杠铃',difficulty:5,sets:'3-5 × 4-8',breath:'拉起前吸气屏息',tips:['髋铰链启动，非深蹲','全程保持背部中立位','杠铃贴腿完成拉起'],mistakes:['起始就弯腰','耸肩借力','杠铃远离身体']},
  {id:'bench',name:'杠铃卧推',en:'Barbell Bench Press',muscle:'胸',equip:'杠铃',difficulty:4,sets:'3-5 × 6-12',breath:'推起呼气 / 下放吸气',tips:['肩胛骨后收下沉','双脚踩实地面','杠铃触胸下沿'],mistakes:['耸肩推','手腕锁死','触胸过高']},
  {id:'latpulldown',name:'高位下拉',en:'Lat Pulldown',muscle:'背',equip:'固定器械',difficulty:2,sets:'3-4 × 10-15',breath:'下拉呼气 / 还原吸气',tips:['身体微后倾 15°','肘部引向身体两侧','顶峰挤压背阔肌'],mistakes:['大幅前倾借力','下拉过头','耸肩代偿']},
  {id:'pullup',name:'引体向上',en:'Pull Up',muscle:'背',equip:'无器械',difficulty:4,sets:'3-5 × 6-12',breath:'拉起呼气 / 下放吸气',tips:['全程核心收紧','下放至手臂完全伸直','避免摆动借力'],mistakes:['半程摆动','耸肩代偿','幅度不足']},
  {id:'pushup',name:'俯卧撑',en:'Push Up',muscle:'胸',equip:'无器械',difficulty:2,sets:'3-4 × 12-20',breath:'撑起呼气 / 下放吸气',tips:['头到脚跟一条直线','肘部与躯干约 45°','下放至胸部接近地面'],mistakes:['塌腰撅臀','肘部外展 90°','只下压半程']},
  {id:'plank',name:'平板支撑',en:'Plank',muscle:'核心',equip:'无器械',difficulty:1,sets:'3-4 × 30-60s',breath:'均匀呼吸，腹部持续收紧',tips:['臀部与膝盖同高','不塌腰不撅臀','全程呼吸不停止'],mistakes:['臀部下坠','憋气','臀部抬高']},
  {id:'curl',name:'哑铃弯举',en:'Dumbbell Curl',muscle:'臂',equip:'哑铃',difficulty:1,sets:'3-4 × 10-15',breath:'弯起呼气 / 下放吸气',tips:['肘部固定贴身','顶峰收缩肱二头肌','避免身体前后摆动'],mistakes:['甩动借力','肘部前移','下放过快']},
  {id:'ropepress',name:'绳索下压',en:'Rope Tricep Pressdown',muscle:'臂',equip:'固定器械',difficulty:2,sets:'3-4 × 12-15',breath:'下压呼气 / 还原吸气',tips:['大臂垂直固定','末端两手分开','身体保持稳定'],mistakes:['大臂前后摆动','下压过度锁肘','耸肩']},
  {id:'legpress',name:'腿举机',en:'Leg Press',muscle:'腿',equip:'固定器械',difficulty:2,sets:'3-5 × 10-15',breath:'蹬出呼气 / 回收吸气',tips:['背部贴紧靠背','蹬至膝盖接近伸直','回收至 90°'],mistakes:['膝盖完全锁死','臀部离座','幅度过大']},
  {id:'kettlebell',name:'壶铃摇摆',en:'Kettlebell Swing',muscle:'核心',equip:'壶铃',difficulty:3,sets:'3-4 × 15-20',breath:'甩起呼气 / 回收吸气',tips:['髋铰链发力，非弯举','顶峰臀部收紧','壶铃高度至胸口'],mistakes:['用腰甩起','壶铃前推过头','手臂发力']},
  {id:'bandrow',name:'弹力带划船',en:'Band Row',muscle:'背',equip:'弹力带',difficulty:1,sets:'3-4 × 12-20',breath:'划起呼气 / 还原吸气',tips:['挺胸直立','肘部贴身体划向腰部','顶峰挤压背肌'],mistakes:['弯腰借力','耸肩','弹力带松脱']},
  {id:'burpee',name:'波比跳',en:'Burpee',muscle:'有氧',equip:'无器械',difficulty:3,sets:'3-4 × 10-20',breath:'起跳呼气',tips:['全程节奏连贯','落地屈膝缓冲','可根据能力跳过俯卧撑'],mistakes:['落地跺脚','节奏断断续续','塌腰']},
  {id:'run',name:'跑步（有氧）',en:'Running',muscle:'有氧',equip:'无器械',difficulty:2,sets:'20-40 min',breath:'鼻吸口呼，3步一循环',tips:['心率区间 60-80% 最大心率','落地脚跟/全脚掌均可','保持核心收紧'],mistakes:['步频过低','身体前倾过大','手腕下垂']},
  {id:'chestpress',name:'坐姿推胸机',en:'Seated Chest Press',muscle:'胸',equip:'固定器械',difficulty:1,sets:'3-4 × 12-15',breath:'推起呼气 / 还原吸气',tips:['靠背贴合','握位与肩同宽','顶峰停留 1 秒'],mistakes:['靠背离开','耸肩','推过头锁肘']},
  {id:'barrow',name:'杠铃俯身划船',en:'Barbell Row',muscle:'背',equip:'杠铃',difficulty:4,sets:'3-5 × 8-12',breath:'划起呼气 / 下放吸气',tips:['躯干前倾 45-60°','肘部向后划','全程背部平直'],mistakes:['耸肩代偿','躯干起伏','借力甩动']},
  {id:'lunge',name:'箭步蹲',en:'Lunge',muscle:'腿',equip:'无器械',difficulty:2,sets:'3-4 × 10-12/侧',breath:'下蹲呼气 / 起身吸气',tips:['前腿膝不超过脚尖','后膝接近触地','躯干保持直立'],mistakes:['躯干前倾','膝内扣','幅度不足']},
  {id:'ohp',name:'杠铃过头推举',en:'Overhead Press',muscle:'肩',equip:'杠铃',difficulty:4,sets:'3-5 × 6-12',breath:'推起呼气 / 下放吸气',tips:['核心与臀肌收紧','杠铃轨迹过面部','全程不要拱腰'],mistakes:['腰背反弓','耸肩','下放不稳']},
  {id:'hangleg',name:'悬垂举腿',en:'Hanging Leg Raise',muscle:'核心',equip:'无器械',difficulty:4,sets:'3-4 × 8-15',breath:'抬起呼气 / 下放吸气',tips:['骨盆后倾启动','抬腿至水平','避免摆动'],mistakes:['甩腿借力','下放过快','耸肩']},
]

export const MUSCLES = ['全部','胸','背','肩','臂','腿','核心','有氧']
export const EQUIPS = ['全部','无器械','哑铃','杠铃','固定器械','弹力带','壶铃']

export function getAction(id) {
  return ACTIONS.find(a => a.id === id)
}
