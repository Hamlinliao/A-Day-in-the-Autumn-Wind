# 风阅秋日 · A Day in the Autumn Wind

一本被秋风轻轻翻动的 9:16 动态艺术绘本。五段杭州秋日影像就是五张画页：滑动、划动鼠标，或者对着麦克风轻轻吹气，风会翻开纸页；风停，就停在当前这一页。

<img width="780" height="1688" alt="preview" src="https://github.com/user-attachments/assets/87c4e482-9efe-4be4-b387-7a9f69ff8b43" />

点击体验：https://wind-reads-autumn.surge.sh/


## 交互

- **无封面启动**：第一段「晨曦 06:30」视频直接作为首页，没有封面、启动页或开始按钮。
- **五张画页**：晨曦 06:30 / 清昼 10:00 / 斜阳 16:30 / 暮色 18:30 / 深夜 21:00。
- **滑动起风**：触摸或鼠标划动屏幕即可翻页。第一页的任何有效滑动都会打开第二页；之后左滑向前、右滑向后。第五页向前会重新回到晨曦，反向可以回看。
- **吹气翻页**：轻触画面中部偏下的金色叶片，授权麦克风后可以真实吹气。吹气在本地由 Web Audio API 实时分析，不录制、不上传。
- **只翻一页**：一次吹气或一次划动只触发一次翻页；转场和新风冷却期间不会重复触发。
- **不自动翻页**：前四页循环播放；第五页播放结束后停在星月夜结尾，底部章节落款逐渐淡去，音乐继续。
- **风力视觉**：翻页时画页边缘像纸一样被风揭开，配合极细风线、少量飘叶和合成风声；转场 1.3–1.9 秒，风力控制速度与弧度。
- **极简界面**：没有导航栏、进度条、播放器控件；底部只有章节落款和极小的声音开关。
- <img width="720" height="1280" alt="01" src="https://github.com/user-attachments/assets/824c7949-4a3c-4418-9c9c-189cc7806dea" />
<img width="717" height="1280" alt="02" src="https://github.com/user-attachments/assets/31b1ca8d-f874-4494-8621-33f9fa3b16aa" />
<img width="717" height="1280" alt="03" src="https://github.com/user-attachments/assets/72234836-ed52-48db-ba24-76e5ce5e5a4b" />
<img width="717" height="1280" alt="04" src="https://github.com/user-attachments/assets/7bb44b0d-80f7-48f8-b707-5b2a6713b738" />
  <img width="717" height="1280" alt="05" src="https://github.com/user-attachments/assets/9b4a4aae-1272-4390-b491-a1cf4fb30d4a" />


> 麦克风需要安全上下文：`localhost` 或 HTTPS。通过局域网 HTTP 地址打开时，浏览器会拒绝麦克风，但滑动起风仍然完整可用。

## 运行

需要 Node.js 18 或更高版本。项目没有第三方运行时依赖，无需 `npm install`。

```bash
cd wind-reads-autumn
npm start
```

打开：

```text
http://localhost:4173
```

`server.js` 是本地预览服务器，支持视频和音频的 HTTP Range。项目本身是纯静态前端，也可直接部署到 Surge、GitHub Pages 或其他静态托管；生产环境请使用 HTTPS，确保麦克风可用。

## 配乐说明

原站的背景音乐使用了久石譲的《風のとおり道》（Kaze no Toorimichi）。该曲目受版权保护，**本仓库不包含音频文件**，也未授予再分发权利。请不要在未获授权的情况下把原曲提交到公开仓库。

要启用音乐，请把你有权使用的音频命名为 `autumn-wind.mp3` 放入 `assets/audio/`。站点会在首次交互时从第 10 秒开始播放，并在循环时回到第 10 秒；如果改用其他曲目，可调整 `js/main.js` 中的 `MUSIC_START`。

没有音频文件时，画页、吹气、滑动和合成风声仍然可以工作，声音开关只负责背景音乐。

视频文件在页面中始终静音；仓库包内保留了视频文件原样。若视频文件包含的原始音轨并非自有素材，请在公开前确认其授权或自行移除音轨。

## 项目结构

```text
wind-reads-autumn/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── assets/
│   ├── videos/01.mp4 … 05.mp4
│   ├── posters/01.jpg … 05.jpg
│   └── audio/README.md
├── docs/preview.jpg
├── server.js
├── package.json
├── LICENSE
└── README.md
```

视频与海报是本作品的一部分，保持原始 9:16 画幅；首次克隆体积约 100 MB。

## 技术

- 原生 HTML / CSS / JavaScript，无框架、无构建步骤、无第三方运行时库。
- Pointer Events 处理触摸、鼠标划动和叶片点击。
- 双 `<video>` 层：只有当前页和参与转场的相邻页播放，其余暂停；海报与天空色兜底。
- 动态波浪 `clip-path` 翻页；SVG 风线、飘叶和纸页边缘。
- Web Audio API：全局背景音乐、合成风声、麦克风分析共用一套音频图。
- 吹气检测综合短时能量、频谱平坦度、谱质心、过零率和安静复位/冷却，减少音乐和单次吹气造成的误触。

## License

代码与原创视觉素材采用 [MIT License](LICENSE)。原版背景音乐不包含在本仓库中，不在本仓库的许可范围内。
