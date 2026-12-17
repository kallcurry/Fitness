<p align="center">
  <img src="assets/icon-1024.png" width="120" alt="PULSE·脉冲" />
</p>

<h1 align="center">PULSE·脉冲</h1>

<p align="center">
  <b>AI 驱动的健身训练伙伴 —— 练得对，才有效。</b>
</p>

<p align="center">
  <a href="#下载">下载 Android</a> ·
  <a href="#功能特性">功能</a> ·
  <a href="#技术栈">技术栈</a> ·
  <a href="DEVELOPMENT.md">开发文档</a>
</p>

---

## 简介

PULSE·脉冲 是一款面向健身爱好者的移动应用：从**动作学习**到**AI 实时纠错**，从**智能计划**到**进度追踪**，覆盖「练前 → 练中 → 练后」完整闭环。深色界面 + 橙色脉冲视觉，专注训练本身。

## 功能特性

### 🤖 AI 动作纠错
打开摄像头，MediaPipe 姿态估计实时捕捉 33 个身体关键点，按动作类型判定关键关节角度（髋 / 肘 / 躯干），超限时即时标注骨架并给出纠正提示——深蹲蹲不够、卧推肘部过度弯曲、平板支撑塌腰，一眼识别。

### 📋 智能训练计划
选择目标（减脂 / 增肌 / 塑形）、经验等级、每周训练天数，一键生成 **PPL（推拉开腿）/ HIIT / 全能** 三种模板的周计划。动作自动匹配难度、组次与间歇时间，并根据你最近的 RPE 表现智能提示加重量。

### 📚 19 个标准动作库
覆盖胸、背、腿、肩、臂、核心、有氧七大肌群，每个动作配教学视频、要点分解、常见错误与呼吸节奏。支持肌群 / 器械 / 关键词三重筛选。

### 🎬 教学视频
每个动作内置教学视频播放器，支持自定义进度条与要点速查；跟练时可随时展开小窗边看边做。

### ⚖️ 体脂追踪
记录体重、体脂率、腰围与对比照片（自动压缩存储），支持**前后对比**（差值绿色=改善、红色=恶化）与体重 / 体脂双曲线趋势图，变化看得见。

### 💬 社区
分享减脂心得、打卡记录、训练疑问；发帖、配图、点赞、评论，和同样热爱训练的人一起坚持。

### 📈 进度与打卡
每日打卡热力图、连续天数、训练徽章、本周训练量柱状图——让每一次努力都被记录。

## 下载

| 平台 | 版本 | 下载 |
|---|---|---|
| Android | v0.2.0（9.8 MB，已签名） | [Pulse-0.2.0.apk](https://raw.githubusercontent.com/kallcurry/Fitness/main/Pulse-0.2.0.apk) |
| Android | v0.1.0（287 KB） | [Pulse-0.1.0.apk](https://raw.githubusercontent.com/kallcurry/Fitness/main/Pulse-0.1.0.apk) |
| iOS | 工程已就绪，待 Mac + Xcode 编译 | — |

> Android：下载 APK 后传到手机直接安装（需允许「安装未知来源应用」）。
> Web 版：克隆仓库后 `npm install && npm run dev`，或构建后部署 `dist/`（含 PWA manifest）。

## 技术栈

| 层 | 选型 |
|---|---|
| 前端 | React 18 + Vite 5 + Tailwind CSS 3 |
| AI | MediaPipe Tasks Vision（Pose Landmarker，端侧推理） |
| 移动端 | Capacitor（Android / iOS）+ 纯 WebView 壳（免 Gradle 打包） |
| 存储 | localStorage（MVP 阶段） |
| 图表 | Recharts + 自绘 SVG |

## 项目结构

```
mvp/
├── src/
│   ├── pages/        # 9 个页面（今日/训练/动作库/进度/我的/计划/AI纠错/体脂/社区）
│   ├── components/   # 视频播放器等通用组件
│   ├── data/         # 动作库、计划模板、纠错规则、视频源
│   └── lib/          # 数据层（localStorage）
├── android-standalone/  # 纯 WebView Android 壳工程
├── android/            # Capacitor 标准工程
├── ios/                # iOS 工程（Xcode 编译）
└── assets/             # 品牌图标母版与生成脚本
```

## 开发

```bash
npm install --cache ./npm-cache
npm run dev        # http://localhost:3000
npm run build      # 生产构建 → dist/
./build-apk.sh     # 打包签名 APK（版本号自动读取 package.json）
```

详细的开发指南、数据模型、打包管线与迭代路线见 **[DEVELOPMENT.md](DEVELOPMENT.md)**。

## 许可

个人项目，仅供学习交流。动作库数据与 `动作库/actions.json` 保持一致。
