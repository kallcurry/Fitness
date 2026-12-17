# PULSE·脉冲 开发文档

> 面向开发者的技术细节：数据模型、打包管线、图标生成、迭代路线。产品介绍见 [README.md](README.md)。

## 快速开始

```bash
cd 健身APP/mvp
npm install --cache ./npm-cache
npm run dev        # http://localhost:3000
npm run build      # 生产构建 → dist/
```

## 页面路由

| 路由 | 功能 |
|---|---|
| `/home` | 今日打卡、本周热力图、推荐训练 |
| `/workout` | 跟练流程：教学视频（可展开）+ 计时 + 组次回填 + RPE；支持 `?start=actionId` 直接进入 |
| `/library` | 19 个动作，肌群/器械/搜索三重筛选 |
| `/action/:id` | 动作详情：教学视频播放器、要点、常见错误、组次呼吸 |
| `/progress` | 徽章、体重/体脂曲线、本周训练柱状图、最近记录 |
| `/profile` | 身体数据（可编辑）、训练目标、设置 |
| `/plan` | 智能计划：目标×等级×周天数 → PPL/HIIT/全能 周计划（可保存） |
| `/coach` | AI 纠错：摄像头 + MediaPipe 姿态估计，关键角度实时判定 + 骨架标注 |
| `/bodyfat` | 体脂：记录（照片自动压缩）、前后对比、体重/体脂趋势图 |
| `/community` | 社区：帖子流、发帖、点赞、评论 |

## 数据模型（localStorage key: `pulse_mvp`）

```json
{
  "profile":  { "name", "goal", "weight", "bodyFat", "waist", "heightCm" },
  "checkins": [{ "date", "minutes", "sets", "kcal" }],
  "sessions": [{ "id", "date", "actionId", "sets": [{ "reps", "weight", "rpe" }] }],
  "badges":   [string],
  "streak":   number,
  "plan":     { "template", "params", "generatedAt", "days": [...] },
  "bodyfat":  [{ "id", "date", "weightKg", "bodyFat", "waistCm", "photos": [{ "name", "dataUrl" }] }],
  "community": { "posts": [{ "id", "author", "avatarEmoji", "title", "content", "likes", "likedByMe", "comments": [...] }] }
}
```

## 关键模块

| 模块 | 说明 |
|---|---|
| `src/data/actions.js` | 19 个动作（id/name/en/muscle/equip/difficulty/sets/breath/tips/mistakes）+ MUSCLE_COLOR |
| `src/data/formRules.js` | AI 纠错规则：14 个动作的角度类型（hip/elbow/torso/rhythm）与标准区间 |
| `src/data/plans.js` | 计划模板引擎：PPL / HIIT / BALANCE，`generatePlan(goal, level, daysPerWeek)` |
| `src/data/videos.js` | 19 个动作的教学视频源（当前为 CC 样片占位，替换 `url` 字段即可换实拍） |
| `src/lib/storage.js` | 数据层：load/updateData + 体脂/社区增删改 + 照片 canvas 压缩 |
| `src/pages/FormCoach.jsx` | MediaPipe PoseLandmarker 实时分析（wasm 走 CDN，模型在 `public/models/`） |

## 移动端打包

### Android APK（无需 Gradle / Android Studio）

```bash
npm run build                 # 生成 dist/
./build-apk.sh                # 版本号自动读 package.json，产出 dist/pulse-x.y.z.apk
adb install dist/pulse-x.y.z.apk
```

- 管线：aapt2 → javac → d8 → zipalign → apksigner，SDK 取自 `../.tools/android/sdk`（build-tools 35.0.1 + platform 35）
- `android-standalone/`：纯 WebView 壳工程（无第三方依赖，JRE 也能编）
- `android/`：Capacitor 标准工程，有 Android Studio 时可 `./gradlew assembleDebug` 走完整 Bridge
- iOS：`ios/` 工程已生成，需在 Mac + Xcode 里编译
- **注意**：APK 产物在 `dist/`（被 gitignore），发布时需手动复制到仓库根目录再提交（如 `Pulse-0.2.0.apk`）

### 品牌图标

- 母版：`assets/icon.svg`（深色 #0A0E1A 底 + 橙色 #FF6A3D 心电图脉冲线）
- `assets/gen_all_icons.py` 一键生成：Android mipmap（5 档 + adaptive foreground）、iOS AppIcon.appiconset（11 规格 + Contents.json）、Web favicon/PWA
- Web：`favicon.ico`、`src/favicon-192.png`、`src/apple-touch-icon.png`、`assets/pwa-icon-512.png`、`manifest.json`

## 迭代路线

- **v0.1.0**：5 Tab + 动作库 + 打卡 + 训练记录 + 图表
- **v0.2.0**：品牌图标三端同步；AI 动作纠错（MediaPipe）；智能计划生成；教学视频 + 体脂对比 + 社区
- **v0.3.0（计划）**：社区接入 SQLite/后端、教学视频替换实拍、体脂 AI 识别、iOS 上架准备

## 已知事项

- 教学视频源为 CC 公开样片占位（`src/data/videos.js`），上线时替换 `url` 字段为实拍视频
- AI 纠错依赖 `@mediapipe/tasks-vision`（wasm 走 CDN）+ `public/models/pose_landmarker_lite.task`（5.7MB，已入库）；无摄像头设备降级为图文教学引导
- 打卡/训练数据为模拟 seed，接入 SQLite 后替换
- 动作库 19 条与 `../动作库/actions.json`、`../设计稿/actions-data.js` 保持一致
