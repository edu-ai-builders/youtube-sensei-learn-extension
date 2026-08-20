<p align="center">
  <a href="./README.en.md">English</a> · <strong>中文</strong>
</p>

<p align="center">
  <img src="./assets/readme/hero-zh.gif" width="100%" alt="YouTube Sensei：把正在看的视频变成一小节学习。">
</p>

<p align="center">
  <a href="#两分钟开始">开始使用</a> ·
  <a href="#两条学习路径">选择路径</a> ·
  <a href="#学习原语">学习原语</a> ·
  <a href="./docs/process-log-zh.md">制作日志</a>
</p>

<p align="center">
  <img alt="Chrome Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-A995F2?logo=googlechrome&amp;logoColor=white">
  <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-FF8DAD">
  <img alt="Experimental" src="https://img.shields.io/badge/status-experimental-6BBF9E">
</p>

**YouTube Sensei Learn Extension** 是一个开源 Chrome 插件：把你正在看的 YouTube 视频，变成一段可以继续行动的语言学习体验。它读取视频语境，生成结构化学习简报；当你想保存、复看、继续练习时，再把你带回完整的 Learn 页面。

> 真实状态：插件 UI 与两条 BYOK 流程已经实现。下文提到的邮箱登录、每日 3 次额度和线上后端，目前是清晰的集成契约，**还不是已部署的公共服务**。

<p align="center"><sub>动画看不清？可打开 <a href="./assets/readme/hero-zh.svg">静态 SVG 源稿</a>；动效配置也保存在 <code>assets/readme/</code>。</sub></p>

## 从观看到学习

<p align="center"><img src="./assets/readme/section-01-zh.svg" width="100%" alt="从观看到学习：视频、字幕与词卡连成一个循环。"></p>

1. 打开普通的 `youtube.com/watch?v=...` 视频页。
2. 打开插件，生成一份学习简报。
3. 得到学习焦点、摘要、重要表达和可执行练习。
4. 想把这一刻留下来时，打开完整 Learn 页面继续积累。

第一个版本把 **视频 URL 当成一个界面**：Chrome 在观看当下捕捉语境；网页产品负责长期记录、账号、笔记、复习与学习路径。插件不是替代完整学习系统，而是把一个好奇心顺畅带进系统。

## 两条学习路径

<p align="center"><img src="./assets/readme/section-02-zh.svg" width="100%" alt="两条路径：托管登录或自带 API Key。"></p>

| 路径 | 适合谁 | 使用什么 | 当前状态 |
| --- | --- | --- | --- |
| **YouTube Sensei 托管版** | 希望零配置的学习者 | 邮箱登录、YouTube Sensei 后端、服务端持有的 Provider Key | 插件契约已就绪；后端仍需要部署 |
| **自带 OpenAI Key** | 希望直接掌控调用的开发者 | 自己的 RapidAPI 字幕端点/Key + OpenAI Key | 已实现 |
| **自带 DeepSeek Key** | 更偏好 DeepSeek 的开发者 | 自己的 RapidAPI 字幕端点/Key + DeepSeek Key | 已实现 |

规划中的托管免费额度是 **每位账号每天 3 份学习简报**。这个限制必须在服务端计数，而不是存在浏览器里；否则换设备或重装插件就能绕过。具体接口见 [托管 API 契约](./docs/hosted-api-contract.md)。

## 学习原语

<p align="center"><img src="./assets/readme/section-03-zh.svg" width="100%" alt="学习原语：字幕与词卡等可重组模块。"></p>

这个插件不试图把所有语言学习功能塞进一个 popup。它先提供可重组的 **学习原语（primitives）**：不同的人可以按自己的学习习惯和教学框架组合它们。

| 原语 | 可以构成什么 |
| --- | --- |
| **视频语境** | 稳定的视频 URL、标题与学习意图 |
| **带时间的文本** | 字幕、双语阅读、按时间点跳转 |
| **被选中的时刻** | 引文、笔记、句子卡、收藏表达 |
| **语言解释** | 词义、翻译、语法、语境例句 |
| **注意力标记** | 生词、搭配、高价值句子 |
| **练习循环** | 重放、跟读、语速控制、口语练习 |
| **记忆对象** | 能在未来回来复习的词、短语、句子卡 |
| **学习记录** | 笔记、复习计划、目标和跨视频进度 |

摘要工具追求速度；跟读工具追求听说；YouTube Sensei 想连接“我刚刚懂了”与“这会成为我的学习路径”。这些原语值得作为开源协作的起点。

## 两分钟开始

<p align="center"><img src="./assets/readme/section-04-zh.svg" width="100%" alt="两分钟开始：加载、配置、生成。"></p>

### 1. 本地加载插件

```text
1. 下载或 clone 本仓库。
2. 在 Chrome 打开 chrome://extensions。
3. 打开「开发者模式」。
4. 点击「加载已解压的扩展程序」。
5. 选择包含 manifest.json 的本仓库文件夹。
```

### 2. 选择模式

在 `chrome://extensions` 的插件详情中打开 **扩展程序选项（Extension options）**。

#### 自带 Key（不依赖 YouTube Sensei 后端）

1. 选择 **My RapidAPI + OpenAI key** 或 **My RapidAPI + DeepSeek key**。
2. 在 RapidAPI 订阅一个字幕 API，把请求 URL 填入模板栏。
3. 在服务商需要当前视频的位置使用 `{videoId}` 和/或 `{videoUrl}`。
4. 填入 RapidAPI Key 与所选模型服务商的 Key。
5. 保存。Chrome 会请求访问该 API host 的权限。

示例模板：

```text
https://YOUR-API.p.rapidapi.com/transcript?video_id={videoId}
```

本仓库不会指定或捆绑某一个 RapidAPI 字幕产品。服务商、定价、字幕覆盖和返回格式都会变化；请自行选择条款适合自己场景的服务。

#### YouTube Sensei 托管版（需要部署后端）

1. 选择 **YouTube Sensei hosted — email login, 3 per day**。
2. 配置正式 Learn 页面与托管 API 的 base URL。
3. 选择 **Sign in with email**。
4. 服务端完成 magic-link 登录后，再生成学习简报。

插件预期的接口与响应格式都写在 [hosted-api-contract.md](./docs/hosted-api-contract.md)。接口没有部署前，请使用 BYOK 模式。

## 一份简报里有什么？

插件会请你选定的模型返回一份结构化学习简报：学习焦点、基于字幕的摘要、关键想法、重点词汇和下一步练习。OpenAI 路径使用带 JSON Schema 的 Responses API，让 popup 可以稳定渲染字段，而不是猜测一整段散文的结构。提示词也只以传入的字幕为依据，不应杜撰事实或原话。

## 隐私与边界

<p align="center"><img src="./assets/readme/section-05-zh.svg" width="100%" alt="隐私与边界：你的钥匙，你的选择。"></p>

- 你的 RapidAPI、OpenAI 和 DeepSeek Key 仅保存在本地 Chrome extension storage，不会写入源码，也不会写进 Chrome Sync。
- 托管模式的 Provider Key 必须只存在 YouTube Sensei 服务端环境，不能出现在这个开源插件里。
- 为了生成简报，所选视频的字幕会被发送给你选择的模型服务商。
- 托管模式中，服务器会再次校验视频 URL，不能只相信浏览器传进来的 query parameter。
- 字幕是否存在、能否使用取决于视频和服务商；本项目不声称 YouTube Data API 允许无限制读取所有公开视频字幕。

部署共享服务前，请阅读完整的 [隐私说明](./PRIVACY.md) 与 [托管 API 契约](./docs/hosted-api-contract.md)。

## 项目地图

```text
assets/readme/                  README 的可编辑 SVG 与动效源稿
src/popup.*                     浏览器内的学习入口
src/options.*                   Hosted / OpenAI / DeepSeek 配置
src/background.js               Provider 调用、登录流与学习简报逻辑
docs/research.md                竞品与 API 调研笔记
docs/hosted-api-contract.md     邮箱登录和每日 3 次托管方案的后端契约
docs/process-log-zh.md          制作过程记录与播客口播素材
```

## 贡献

这是一个有意保持小巧、好改的插件。欢迎贡献：有文档的字幕 adapter、特定学习目标的简报模板、无障碍与键盘体验、使用合成字幕的测试，以及托管 API 契约的生产实现。

请不要把 Provider Key、真实用户字幕、个人学习数据放进 issue、PR、fixture 或截图。

## 延伸阅读

- [English README](./README.en.md)
- [制作日志与播客叙事（中文）](./docs/process-log-zh.md)
- [YouTube Digest Learning 调研](./docs/research.md)
- [OpenAI Responses API](https://developers.openai.com/api/docs/guides/text)
- [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)

## 许可证

[MIT](./LICENSE) © 2026 EDU AI Builders.
