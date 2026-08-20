# 从 YouTube Sensei Learn 到 Chrome 插件：制作过程日志

日期：2026-08-18 至 2026-08-19

项目：YouTube Sensei Learn Extension
状态：开源插件前端 MVP 已完成；托管登录、每日额度与官网 API 仍待接入正式后端。

这不是“我看到一个插件，所以我也做一个插件”的故事。更准确地说，这是一次把一个已经在网页端发生的学习体验，拆成可被浏览器捕捉、可被用户随时调用、也可被社区重新组合的学习原语（primitives）的过程。

---

## 0. 起点：一个截图带来的问题

最初的输入是一张截图：YouTube 视频正在播放，右侧/浮层是一个名为 **YouTube Digest Learning** 的学习界面。界面里有 Transcript、Overview、Notes、Words 等标签；评论区给出了 GitHub 地址，并说明自动高亮单词、学习功能都在这个开源项目里。

最初的问题不是“这个 UI 好不好看”，而是三个更具体的问题：

1. 这类 Chrome 插件怎么获得 YouTube 视频和字幕？
2. 它为什么会要求 API key；分别是哪一种 API？
3. 如果 YouTube Sensei 已经有 Learn 页面，插件应该复制所有功能，还是成为进入这个学习系统的入口？

这个问题决定了后来的产品方向：**插件不是把网站缩小，而是把学习动作放到用户正在观看视频的那一刻。**

---

## 1. 先做来源核查，而不是照着截图猜

截图中的 GitHub 链接指向 `danniezhang200-ship-it/youtube-digest-learning`。阅读其 README 后，可以确认：

- 它是一个基于 Zara Zhang 的 YouTube Digest 的 community edition / derivative；不是 Zara 的官方单独发行版。
- 它采用 MIT 许可，但“可学习”和“可以复制”不是一回事。我们可以学习架构、产品取舍和开源模式；不应复制代码、品牌、图标或文案。
- 它不依赖自己的 SaaS 后端，而是 BYOK（bring your own key）：每个用户自己带 API key。

这是一个很重要的研究习惯：当看到“别人二创做得很好”时，先问“它继承了什么、改变了什么、它把什么成本交给了用户”，而不是只问“它有哪些按钮”。

来源：

- [YouTube Digest Learning](https://github.com/danniezhang200-ship-it/youtube-digest-learning)
- [上游作者 Zara Zhang 的作品展示](https://deck.zarazhang.com/)

---

## 2. 看见它真正的技术结构：两把 key，不是一把“AI key”

调研后，插件的调用链变得很清晰：

```text
YouTube 视频 URL
       │
       ▼
字幕服务（Supadata） ──► 带时间戳的 transcript
       │
       ▼
模型服务（DeepSeek） ──► 翻译、摘要、释义、笔记与学习内容
       │
       ▼
Chrome side panel / local storage
```

其中：

- **Supadata** 是字幕入口。它接收 YouTube URL，返回视频的原生字幕与时间戳。
- **DeepSeek** 是语言和理解层。它读取字幕，生成翻译、overview、单词解释、笔记等。
- 两把 key 都由用户在插件 Settings 中输入，保存在该用户本机的 Chrome extension storage 中。

因此，这个开源项目本身没有在“提供免费 AI”：它提供的是一个能把用户自己的 provider 连接成学习流程的软件外壳。没有 Supadata，就没有稳定的字幕输入；没有 DeepSeek，就没有它的大部分 AI 学习体验。

这里也澄清了一个常见误解：**YouTube Data API 并不等于任何人都可以无限读取任意公开视频字幕的 API。** 视频 metadata、caption 资源、授权下载与第三方 transcript provider 是不同问题。字幕来源、视频可用性与版权/服务条款必须在产品层被认真处理。

---

## 3. 从“竞品功能”转向“学习原语”

YouTube Digest Learning 的功能看起来很多：双语字幕、单词高亮、单句循环、IPA、发音、生词本、间隔复习、PDF、导出、笔记、摘要……

如果把它们视为一长串 feature checklist，很容易得到一个错误结论：下一步就是把所有功能照着再做一次。

更有价值的观察是：这些功能其实由一组更基础的学习原语组成。

| 学习原语 | 在视频学习中做什么 | 可以组合出的模块 |
| --- | --- | --- |
| 视频上下文 | 标识用户正在学什么 | URL、视频 metadata、学习目标 |
| 时间对齐文本 | 把声音变成可定位的语言单位 | transcript、双语字幕、点击跳转 |
| 可选择片段 | 让用户把“这一句”变成对象 | 引用、笔记、句子卡、收藏 |
| 语言解释 | 降低理解门槛 | 释义、翻译、语法说明、例句 |
| 注意力标记 | 告诉用户什么值得留意 | 单词/搭配/句型高亮 |
| 回放与节奏 | 把被动观看变成练习 | 单句循环、shadowing gap、变速 |
| 记忆对象 | 将临时理解变为可复习材料 | 生词卡、表达卡、句子卡 |
| 复习调度 | 决定下一次什么时候回来 | 间隔复习、每日上限、recall rating |
| 学习产物 | 让学习离开播放器仍可使用 | 笔记、PDF、CSV、分享/保存 |
| 身份与轨迹 | 让多个视频变成长期学习 | 账户、目标、进度、跨视频推荐 |

这也是“插件创新”的核心：它不只是加一个 AI 总结按钮，而是让这些原语出现在学习发生的环境里。

不同人的二创，实际上是在重组同一组原语，并表达不同的教学观：

- 有人相信效率，因此强调 summary、chapter 和 key quotes。
- 有人相信输入与理解，因此强调双语逐句阅读。
- 有人相信听说训练，因此强调 shadowing、循环和间隔。
- 有人相信记忆，因此强调词汇本、复习和导出。
- YouTube Sensei 可以强调“**从一个视频开始，形成个人化学习路径**”：不只是看懂这一条视频，而是把其中的语言变成下一次能用、跨视频能积累的能力。

所以，我们不是在二创一个“视频摘要工具”。我们是在把教学框架拆成 primitives，让它们可组合、可扩展、也可被开源社区按自己的学习法重新组合。

---

## 4. 第一个产品决策：插件做入口，不先复制整个网页

当时 YouTube Sensei 已经有 Learn 页面。于是第一个最小实现不是字幕，也不是模型，而是：

```text
用户在 YouTube 看视频
        │
点击插件
        │
插件规范化当前 video URL
        │
打开 YouTube Sensei /learn?videoUrl=...&source=chrome_extension
        │
官网负责完整学习、登录与保存
```

这个选择背后的思考是：

1. **浏览器插件最独特的能力，是知道用户“此刻正在看什么”。**
   它天然是一个 context sensor，而不是另一个需要用户重新打开的学习网站。
2. **官网最适合承载长期状态。**
   账户、笔记、复习、学习历史、订阅和跨设备同步不应该先放在插件本地。
3. **URL 是最轻的产品接口。**
   一个稳定的 `videoUrl` 参数就能先验证引流和用户意图，不需要在第一天解决全部字幕、AI 和账户问题。
4. **这降低了开源起步的风险。**
   没有 provider key、没有复杂后端，任何人可先 Load unpacked，理解最核心的价值。

于是建立了一个独立 Git 仓库目录，而不是把插件塞进 YouTube Sensei 主项目里：

`youtube-sensei-learn-extension/`

初版是一个 Manifest V3 Chrome extension：读取当前 `youtube.com/watch?v=...`，提供 `Open in Learn` 和 `Copy video URL`。它是可加载的，但有意不包含任何 API key。

---

## 5. 第二个产品决策：开源不等于所有人必须自带 key

接下来的反馈是关键转折：

> 如果我要开源，但并不是每个人都有 API；能不能一部分用户自己 supply RapidAPI、OpenAI 或 DeepSeek，另一部分用户用我们提供的 API，邮箱登录后每天只能看三个？

这把“开源 or SaaS”的二选一，变成了更适合教育工具的 hybrid 模式：

| 用户路径 | 用户提供什么 | YouTube Sensei 提供什么 | 限制 |
| --- | --- | --- | --- |
| Hosted 免费用户 | 邮箱登录 | RapidAPI、模型调用、学习卡 | 每日 3 次 |
| BYOK OpenAI 用户 | RapidAPI key + OpenAI key | 开源插件与 prompt/workflow | 由用户自己的 provider 配额决定 |
| BYOK DeepSeek 用户 | RapidAPI key + DeepSeek key | 开源插件与 prompt/workflow | 由用户自己的 provider 配额决定 |

这不是妥协，而是把不同用户的动机尊重为不同模式：

- 普通学习者要的是零配置、马上体验价值。
- 开发者/高级用户要的是透明、可控、可替换 provider。
- 产品方要的是能控制成本、保留账户关系、测试免费转化的产品路径。
- 开源社区要的是能看懂、fork、替换 prompt 或 provider 的基础设施。

---

## 6. 技术上为什么必须有后端：不能把“我们的 OpenAI key”写在插件里

最容易犯的错误是：既然开源插件需要 API，那么把团队的 OpenAI key 写进 extension 里，让所有人共用。

这是不可行的：开源 extension 的 JavaScript 会被下载、检查和复制；共享 key 会立刻泄露，也无法可靠地控制每天三次。

因此架构被明确分为两条：

```text
                         ┌───────────────────────────────┐
                         │  Hosted: YouTube Sensei 后端   │
                         │  email auth · quota · secrets  │
                         └───────────────┬───────────────┘
                                         │
YouTube URL → Chrome extension ──────────┼──► learning brief / 保存官网
                                         │
                         ┌───────────────┴───────────────┐
                         │ BYOK: 用户自己的 provider key  │
                         │ RapidAPI + OpenAI / DeepSeek   │
                         └───────────────────────────────┘
```

Hosted 模式：

1. 插件通过 Chrome 的授权窗口打开 YouTube Sensei 邮箱 magic-link 登录。
2. 登录成功后，服务器给 extension 一个短期、可撤销、权限受限的 token。
3. 插件发送 video URL 给我们的后端。
4. 后端验证 URL、检查今日次数、调用字幕 provider 与 OpenAI/DeepSeek。
5. 后端返回 learning brief 与 `remaining_today`。

BYOK 模式：

1. 用户在 Settings 输入 RapidAPI endpoint/key 和一个模型 provider key。
2. key 仅保存在用户本机的 `chrome.storage.local`，不进入 Git、不同步到 Chrome Sync、不发送到 YouTube Sensei。
3. extension service worker 先取字幕，再调用户选择的模型。

这里的边界很重要：本地 storage 适用于用户自己选择的 key；团队共享 key 只能放服务器环境变量里。

---

## 7. 实现时具体做了什么

### 7.1 项目骨架

建立了一个独立的 Manifest V3 extension 项目，而不是复制竞品仓库：

```text
youtube-sensei-learn-extension/
├── manifest.json
├── src/
│   ├── popup.html / popup.js / popup.css
│   ├── options.html / options.js
│   └── background.js
└── docs/
    ├── research.md
    ├── hosted-api-contract.md
    └── process-log-zh.md
```

### 7.2 Popup：从“打开网址”到“生成学习卡”

Popup 会：

- 检查当前 tab 是否是一个合法的 YouTube watch URL；
- 取出并规范化 video ID；
- 提供 `Generate learning brief`；
- 显示学习目标、简短摘要、关键概念、语言点和练习建议；
- 提供 `Open full Learn`，把用户带回官网的完整学习体验。

学习卡不是试图取代完整课程，它是一个 30 秒内让用户感到“这个视频可以怎么学”的入口。

### 7.3 Settings：三个可选择的经济模型

Settings 提供：

- `YouTube Sensei hosted — email login, 3 per day`
- `My RapidAPI + OpenAI key`
- `My RapidAPI + DeepSeek key`

RapidAPI endpoint 做成模板，而不是硬编码某一个 API 市场商品，例如：

```text
https://YOUR-API.p.rapidapi.com/transcript?video_id={videoId}
```

这是刻意保留的开放性：RapidAPI 上的字幕服务会变化、价格会变化、response schema 也各有不同。插件读取常见 transcript/captions 响应形状，同时让高级用户替换 endpoint，而不是把这个开源项目绑定到某个短期服务。

### 7.4 Background service worker：把 key 留在正确的位置

所有 provider 请求都从 extension background service worker 发出，而不是 content script：

- content script 如果运行在网页上下文，会扩大 key 暴露面；
- service worker 是 extension 的权限边界；
- popup 只发“请生成这个视频的 brief”的消息，不拿到或显示 key。

OpenAI 路径使用 Responses API 和 Structured Outputs：模型返回固定 JSON schema，而不是一段难以稳定渲染的自由文本。学习卡所需字段是：

```json
{
  "learning_focus": "…",
  "summary": "…",
  "key_ideas": ["…"],
  "vocabulary": [{ "term": "…", "meaning": "…", "context": "…", "why_it_matters": "…" }],
  "practice": ["…"]
}
```

DeepSeek 路径保留 OpenAI-compatible chat completion + JSON object 输出，目的是让社区用户可以选择更适合自己的模型成本/偏好。

OpenAI 的官方文档建议文本生成采用 Responses API；Structured Outputs 用 JSON schema 让 UI 不依赖模型“恰好按格式回答”。

来源：

- [OpenAI Text generation](https://developers.openai.com/api/docs/guides/text)
- [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)

### 7.5 Hosted API contract：把真正不能伪造的事留给服务端

为避免“界面看似有登录、有额度，但任何人改一行本地 code 就能绕过”，写下了服务端 contract：

- `GET /v1/extension/auth/start`：邮箱登录开始；只允许登记过的 Chrome redirect URI。
- `POST /v1/extension/learning-brief`：验证 bearer token、URL、额度，调用 provider。
- 数据库按 `(user_id, usage_date, product)` 记录每日次数。
- 在一个事务中判断并保留额度，使用 idempotency key 避免网络重试重复扣次数。
- 额度耗尽返回 `403 DAILY_LIMIT_REACHED`；插件可引导用户升级或改用 BYOK。

完整约定见：[hosted-api-contract.md](hosted-api-contract.md)。

---

## 8. 已完成、未完成，以及不应夸大的地方

| 状态 | 内容 |
| --- | --- |
| 已完成 | 独立 Git 项目、Manifest V3、URL 识别、跳转 Learn、三种模式的 Settings、RapidAPI/模型调用代码、OpenAI 结构化学习卡、DeepSeek 路径、extension 登录回调接口、服务端 contract、JavaScript/manifest 语法检查。 |
| 需要真实配置后才能测试 | 具体 RapidAPI transcript 产品及其 endpoint、用户自己的 OpenAI/DeepSeek key、不同字幕 response 的实测。 |
| 尚未部署 | YouTube Sensei 正式 API、邮箱 magic-link 服务、数据库、每天三次原子计数、服务器侧 RapidAPI/OpenAI/DeepSeek secrets、官网保存与复习系统。 |
| 明确不做 | 将团队共享 key 写入开源 extension；复制竞品代码或品牌；声称 YouTube Data API 可以任意抓取所有字幕。 |

这段“未完成”的说明在播客里反而很有价值。它展示的是产品思考：一个漂亮 prototype 和一个可以安全运营的产品，中间隔着身份、权限、成本、缓存、失败处理和数据边界。

---

## 9. 可以如何把它讲成播客：一条叙事线

下面不是最终逐字稿，而是一条适合 8–12 分钟口播的结构。它保留发现的过程，不会听起来像功能发布会。

### 开场：从一个“二创插件”开始

“我最近看到一个很有意思的 YouTube 学习插件。它不是一个新的语言学习理论，它只是把视频字幕、翻译、单词高亮、跟读、复习，塞进了我本来就在看的 YouTube 页面。我的第一个反应是：这是不是可以成为 YouTube Sensei 的一个入口？”

### 第一幕：先不急着做，先看它到底靠什么运行

“我后来发现，它背后不是一个神秘的 YouTube AI API。其实是两层：一个服务负责拿字幕，一个模型服务负责理解字幕。更重要的是，它让每个用户自己填自己的 key。也就是说，这个开源插件交付的不是 AI credits，而是一条把服务拼接起来的学习工作流。”

### 第二幕：我没有把它理解成按钮，而是理解成学习积木

“让我兴奋的不是它有多少功能，而是它暴露出一组学习积木：时间对齐的文本、一个可以被选中的句子、一个可以解释的词、一次可控的回放、一个可以在未来出现的复习任务。每个人二创，二创的其实不是同一段代码，而是自己相信的学习方式。”

### 第三幕：为什么插件不该只是网页的缩小版

“我一开始没有让插件直接做全部学习功能。我先让它做一件最自然的事：它知道我现在在看哪条视频。点击一下，带着这个视频 URL 进入 YouTube Sensei Learn。插件是发生在上下文里的入口；网站是承载长期学习轨迹的地方。”

### 第四幕：开源和产品化不是对立的

“但如果只做 BYOK，普通学习者第一步就要去注册 API、复制 key，这太难了。所以我们后来设计成两条路：愿意折腾的用户，可以拿自己的 RapidAPI 和 OpenAI/DeepSeek key；想直接学习的人，用邮箱登录，我们提供每天三次。这不是把开源关起来，而是在保留可 fork、可替换的同时，为不懂 API 的人保留一条零配置入口。”

### 第五幕：一个真正的产品边界

“这里有个很朴素但很重要的原则：团队的 key 绝不能写进开源插件。只要写进去，它就不再是 secret，也无法真的限制三次。登录、额度和支付的真实规则要留在服务器；而用户自带的 key，才留在用户自己的浏览器里。”

### 结尾：回到 YouTube Sensei 的长期方向

“我觉得 YouTube Sensei 的机会不只是把视频总结得更快。它是把一个本来会消失在观看过程里的句子、表达和理解瞬间，变成可以被带走、练习、复习，并在下一个视频里重新连接的学习路径。插件只是门口，真正的产品是那条路径。”

---

## 10. 一句话总结

这次插件制作的核心不是“用 AI 把 YouTube 总结出来”，而是：**把视频语言学习拆成开放的 primitives；用 Chrome 把它放回学习发生的上下文；再用官网把一次观看连接成长期、可保存、可复习的学习轨迹。**
