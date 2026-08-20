# 竞品调研：YouTube Digest Learning（2026-08-18）

调研对象：[`danniezhang200-ship-it/youtube-digest-learning`](https://github.com/danniezhang200-ship-it/youtube-digest-learning)。截图中的作者说明它是 Zara Zhang 的 YouTube Digest 的 **community edition / derivative**，并非 Zara 的原始官方发布。它采用 MIT license，但应当只借鉴产品思路；不要复制其代码、文案、品牌或图标。

## 它如何配置 API

它在 extension 的 Settings 中让每个用户自行输入两把 key：

| 目的 | 服务 | 配置 |
| --- | --- | --- |
| 抓取字幕 | Supadata | `supadataApiKey` |
| AI 翻译、摘要、释义、笔记润色 | DeepSeek | `aiApiKey`，固定 `https://api.deepseek.com/chat/completions` 与 `deepseek-v4-flash` |

仓库的公开 `settings.js` 显示默认 provider 是 DeepSeek，base URL 和 model 固定；key 经 Options 页写入 `chrome.storage.local`。因此请求从扩展直接发往两个第三方，项目自身没有账号、后端、分析或代付额度。

这里有一个很容易混淆的点：**YouTube Data API 不等于“任意公开视频字幕 API”**。Data API 可帮助取公开 video metadata；Caption 资源与下载权限主要面向视频所有者/有授权的账号。若要给一般用户处理任意公开视频，必须明确合法的数据来源与字幕提供策略（例如仅处理可公开取得的原生字幕，或使用有相应条款的第三方 provider），并在官网显示来源、失败状态与隐私说明。

## 它已经具备的英语学习功能

| 能力 | 具体体验 |
| --- | --- |
| 双语阅读 | 原文 / 简中 / 对齐双语 transcript，时间戳可跳转 |
| AI 理解 | Overview、章节、key quotes、选择文本释义、笔记润色 |
| 词汇 | 词性、英美 IPA、发音、英文 contextual definition、按学习历史智能高亮 |
| 听说 | 播放器同步字幕；单句循环与 0.8 / 1.5 / 2.5 秒 shadowing 间隔 |
| 记忆 | 生词本、跨视频再次高亮、四档回忆评分、间隔复习、每日 10 新词 / 20 复习限制 |
| 输出 | 词汇 CSV、可打印 HTML/Markdown/text transcript、intensive-reading PDF |
| 成本体验 | transcript / 翻译 / intensive reading 结果缓存，翻译按滚动懒加载 |

## 对 YouTube Sensei 的启发与差异化

这个插件把“**看懂、跟读、存词、复习**”做得很全，适合重度语言学习者。YouTube Sensei 不应只再造一个 transcript 面板；更有价值的定位是“把任意视频变成有目标、可持续的学习路径”。可以优先强化：

1. **学习意图**：用户选目标（听力、商务表达、面试、专业主题），系统基于该视频生成任务，而不只是翻译。
2. **可迁移练习**：把视频中的表达变成个人例句、口语模拟、微写作反馈和下一次复习，而非单纯单词收藏。
3. **跨视频学习轨迹**：围绕技能/主题把多个视频的词、句型和任务串成 path，形成官网账户的长期价值。
4. **低摩擦入口**：点击扩展即到学习页；试用内容先呈现，保存时登录。不要让用户先去申请两个第三方 API key。

## 推荐的 API 架构

```text
YouTube watch page
        │ canonical URL
        ▼
Chrome extension ──► YouTube Sensei /learn?videoUrl=...&source=chrome_extension
                                  │ authenticated, rate-limited API
                                  ▼
                          YouTube Sensei backend
                       ┌──────────┴──────────┐
                       ▼                     ▼
               transcript provider      LLM provider
                       │                     │
                       └──── cache / DB ─────┘
                                  │
                                  ▼
                    user library / notes / review plan
```

关键原则：第三方 key 只放服务器环境变量；前端/扩展拿到的是短期 session 或 backend response。若以后允许高级用户 BYOK，也应作为官网账户的可选项，使用加密保存和清晰的用量/隐私说明，而不是 P0 安装门槛。

## 公开资料

- [YouTube Digest Learning README](https://github.com/danniezhang200-ship-it/youtube-digest-learning) — 功能、API 配置、隐私说明与限制。
- [Supadata transcript documentation](https://docs.supadata.ai/guides/transcript) — native / generated transcript 模式与请求行为。
- [YouTube Data API captions reference](https://developers.google.com/youtube/v3/docs/captions) — captions 资源的官方范围与授权要求。
- [DeepSeek API documentation](https://api-docs.deepseek.com/) — Chat Completions 接口与账户配置。
