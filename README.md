# PULSE·脉冲 MVP

健身 APP MVP，深色主题 + 橙色主色，5 Tab 架构。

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
| `/workout` | 跟练流程：视频占位 + 计时 + 组次回填 + RPE；支持 `?start=actionId` 直接进入 |
| `/library` | 19 个动作，肌群/器械/搜索三重筛选 |
| `/action/:id` | 动作详情：视频、要点、常见错误、组次呼吸 |
| `/progress` | 徽章、体重/体脂曲线、本周训练柱状图、最近记录 |
| `/profile` | 身体数据（可编辑）、训练目标、设置 |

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

**直接下载（v0.1.0）**：
- [Pulse-0.1.0.apk](https://raw.githubusercontent.com/kallcurry/Fitness/main/Pulse-0.1.0.apk)（287 KB，已签名）
- 传到手机后直接安装即可（需允许"安装未知来源应用"）

**自己打包**：
```bash
npm run build                 # 生成 dist/
./build-apk.sh                # 产出 dist/pulse-0.1.0.apk（可用 VERSION=0.2.0 覆盖版本号）
adb install dist/pulse-0.1.0.apk
```

- 管线：aapt2 → javac → d8 → zipalign → apksigner，SDK 取自 `../.tools/android/sdk`（build-tools 35.0.1 + platform 35）
- `android-standalone/`：纯 WebView 壳工程（无第三方依赖，JRE 也能编）
- `android/`：Capacitor 标准工程，有 Android Studio 时可 `./gradlew assembleDebug` 走完整 Bridge
- iOS：`ios/` 工程已生成，需在 Mac + Xcode 里编译

## 路线图

- **MVP（当前）**：5 Tab + 动作库 + 打卡 + 训练记录 + 图表
- **V1.1**：MediaPipe 姿态估计 → AI 动作纠错（角度/时间轴标注）
- **V1.2**：智能训练计划生成（PPL/HIIT 模板 + 目标驱动）
- **V2.0**：真人教学视频、体脂对比照、社区

## 说明

- 视频位为占位（`▶️ 教学视频`），V2.0 替换为真实视频
- 打卡/训练数据为模拟 seed，真机接入 SQLite 后替换
- 动作库 19 条与 `../动作库/actions.json`、`../设计稿/actions-data.js` 保持一致
