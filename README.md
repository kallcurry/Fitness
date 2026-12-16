# PULSE·脉冲 MVP

健身 APP MVP，深色主题 + 橙色主色，9 Tab 架构。品牌图标：深色底 + 橙色心电图脉冲线（PULSE·脉冲）。

## 快速开始

```bash
cd 健身APP/mvp
npm install --cache ./npm-cache
npm run dev        # http://localhost:3000
npm run build      # 生产构建 → dist/
```

## 技术栈

| 层 | 选型 |
|---|---|
| 框架 | React 18 + Vite 5 |
| 路由 | react-router-dom 6（5 Tab + 动作详情） |
| 样式 | Tailwind CSS 3（深色 bg #0A0E1A / 主橙 #FF6A3D） |
| 图表 | recharts（体重/体脂曲线） |
| 存储 | localStorage（MVP），V2.0 迁移 SQLite |

## 页面

| 路由 | 功能 |
|---|---|
| `/home` | 今日打卡、本周热力图、推荐训练 |
| `/workout` | 跟练流程：教学视频（可展开）+ 计时 + 组次回填 + RPE；支持 `?start=actionId` 直接进入 |
| `/library` | 19 个动作，肌群/器械/搜索三重筛选 |
| `/action/:id` | 动作详情：教学视频播放器、要点、常见错误、组次呼吸 |
| `/progress` | 徽章、体重/体脂曲线、本周训练柱状图、最近记录 |
| `/profile` | 身体数据（可编辑）、训练目标、设置 |
| `/plan` | V1.2 智能计划：目标×等级×周天数 → PPL/HIIT/全能 周计划（可保存） |
| `/coach` | V1.1 AI 纠错：摄像头 + MediaPipe 姿态估计，关键角度实时判定 + 骨架标注 |
| `/bodyfat` | V2.0 体脂：记录（照片自动压缩）、前后对比、体重/体脂趋势图 |
| `/community` | V2.0 社区：帖子流、发帖、点赞、评论 |

## 数据模型（localStorage key: `pulse_mvp`）

```json
{
  "profile":  { "name", "goal", "weight", "bodyFat", "waist", "heightCm" },
  "checkins": [{ "date", "minutes", "sets", "kcal" }],
  "sessions": [{ "id", "date", "actionId", "sets": [{ "reps", "weight", "rpe" }] }],
  "badges":   [string],
  "streak":   number
}
```

## 移动端打包

### Android APK（无需 Gradle / Android Studio）

**直接下载（v0.2.0）**：
- [Pulse-0.2.0.apk](https://raw.githubusercontent.com/kallcurry/Fitness/main/Pulse-0.2.0.apk)（9.8 MB，已签名，含 AI 纠错 MediaPipe 模型）
- 传到手机后直接安装即可（需允许"安装未知来源应用"）
- v0.1.0：[Pulse-0.1.0.apk](https://raw.githubusercontent.com/kallcurry/Fitness/main/Pulse-0.1.0.apk)（287 KB）

**自己打包**：
```bash
npm install --cache ./npm-cache
npm run build                 # 生成 dist/
./build-apk.sh                # 版本号自动读 package.json，产出 dist/pulse-0.2.0.apk
adb install dist/pulse-0.2.0.apk
```

- 管线：aapt2 → javac → d8 → zipalign → apksigner，SDK 取自 `../.tools/android/sdk`（build-tools 35.0.1 + platform 35）
- `android-standalone/`：纯 WebView 壳工程（无第三方依赖，JRE 也能编）
- `android/`：Capacitor 标准工程，有 Android Studio 时可 `./gradlew assembleDebug` 走完整 Bridge
- iOS：`ios/` 工程已生成，需在 Mac + Xcode 里编译

## 路线图

- **MVP（v0.1.0）**：5 Tab + 动作库 + 打卡 + 训练记录 + 图表
- **V1.1（v0.2.0，已完成）**：MediaPipe 姿态估计 → AI 动作纠错（`/coach`，14 个动作的角度规则）
- **V1.2（v0.2.0，已完成）**：智能训练计划生成（`/plan`，PPL/HIIT/全能 模板 + 目标/等级驱动）
- **V2.0（v0.2.0，已完成）**：
  - 真人教学视频：19 个动作各配教学视频源（`src/data/videos.js`，当前为 CC 样片占位，可替换为实拍 mp4），ActionDetail 完整播放器 + Workout 内"看教学"小窗
  - 体脂对比照（`/bodyfat`）：记录（照片 canvas 压缩至 480px JPEG）、前后对比、体重/体脂双折线趋势
  - 社区（`/community`）：帖子流、发帖、点赞、评论（localStorage，上限 50 帖）
- **V2.1（计划）**：社区接入 SQLite/后端、视频替换为实拍、体脂 AI 识别

## 品牌图标

- 母版：`assets/icon.svg`（深色 #0A0E1A 底 + 橙色 #FF6A3D 心电图脉冲线）
- `assets/gen_all_icons.py` 一键生成：Android mipmap（5 档 + adaptive foreground）、iOS AppIcon.appiconset（11 规格）、Web favicon/PWA
- Web：`favicon.ico`、`src/favicon-192.png`、`src/apple-touch-icon.png`、`assets/pwa-icon-512.png`、`manifest.json`

## 说明

- 教学视频源为 CC 公开样片占位（`src/data/videos.js`），上线时替换 `url` 字段为实拍视频即可
- AI 纠错依赖 `@mediapipe/tasks-vision`（wasm 走 CDN）+ `public/models/pose_landmarker_lite.task`（5.7MB，已入库）；无摄像头设备会降级为引导页
- 打卡/训练数据为模拟 seed，真机接入 SQLite 后替换
- 动作库 19 条与 `../动作库/actions.json`、`../设计稿/actions-data.js` 保持一致
