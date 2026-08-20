# Hosted mode：邮箱登录、每天 3 次与 API 设计

这是 YouTube Sensei 官网后端需要实现的接口约定。Chrome extension 已经按照该约定发送请求；在正式域名、数据库与邮件服务接入前，**hosted mode 不会真正出结果**。BYOK 模式不依赖此后端。

## 用户体验

```text
Extension → “Sign in with email”
          → YouTube Sensei email magic link
          → extension callback with short-lived access token
          → Generate learning brief
          → server atomically verifies: today < 3?
          → server retrieves transcript + calls chosen AI provider
          → returns brief and remaining count
```

每天的次数必须由服务器计算；绝不能把次数只记录在 Chrome storage，否则重装扩展、换设备或改本地值就能绕过。

## 1. 启动邮件登录

`GET /v1/extension/auth/start?redirect_uri=https://<extension-id>.chromiumapp.org/auth`

- 仅接受已登记的 Chrome redirect URL（不能开放重定向）。
- 展示 email 输入框，发送 magic link；用户在同一浏览器完成验证。
- 成功后重定向至：
  `https://<extension-id>.chromiumapp.org/auth#access_token=<short_lived_token>`
- Token 仅可访问 extension API，建议有效期 7–30 天，可撤销。不要把 session cookie 或 provider key 放进 fragment。

扩展通过 `chrome.identity.launchWebAuthFlow` 启动这段流程，并只把 access token 存入 `chrome.storage.local`。

## 2. 生成学习卡

`POST /v1/extension/learning-brief`

Headers:

```http
Authorization: Bearer <extension_access_token>
Content-Type: application/json
```

Request:

```json
{ "video_url": "https://www.youtube.com/watch?v=VIDEO_ID" }
```

Success response:

```json
{
  "brief": {
    "learning_focus": "Persuasion language",
    "summary": "…",
    "key_ideas": ["…"],
    "vocabulary": [{
      "term": "…",
      "meaning": "…",
      "context": "…",
      "why_it_matters": "…"
    }],
    "practice": ["…"]
  },
  "remaining_today": 2
}
```

Errors use JSON `{ "error": "…", "code": "…" }`:

- `401 AUTH_REQUIRED` — extension opens the sign-in flow.
- `403 DAILY_LIMIT_REACHED` — display an upgrade / BYOK choice.
- `422 VIDEO_UNAVAILABLE` — no usable permitted transcript.
- `429 PROVIDER_RATE_LIMITED` — retry later; do not decrement twice.

## 3. The atomic 3-per-day check

Use a table keyed by `(user_id, usage_date, product)`:

```sql
CREATE TABLE daily_usage (
  user_id UUID NOT NULL,
  usage_date DATE NOT NULL,
  product TEXT NOT NULL DEFAULT 'extension_learning_brief',
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, usage_date, product)
);
```

Within one database transaction, lock/upsert the row, reject if `count >= 3`, then increment it **before** dispatching billable provider work. Associate the request with an idempotency key, so a browser retry returns the first result rather than consuming a second credit. If subtitle retrieval fails before any model call, reverse the reservation or mark it expired.

## 4. Provider selection on the server

For hosted users, keys belong only in server environment variables:

```text
RAPIDAPI_KEY=...
OPENAI_API_KEY=...
DEEPSEEK_API_KEY=...       # optional fallback or plan-specific provider
```

The service chooses a subtitle provider, uses OpenAI or DeepSeek according to the product plan, validates the video URL, limits transcript length, caches successful results, and returns the same `brief` object as BYOK mode. Never expose a shared RapidAPI/OpenAI/DeepSeek key to the extension.

## 5. Data and privacy

- Store the canonical video ID, not every raw URL/query parameter.
- Tell users the transcript is sent to the chosen AI provider when they generate a brief.
- Cache by video ID and model/prompt version; keep personal notes and learning history scoped to the authenticated account.
- Follow YouTube and transcript-provider terms for captions. A YouTube URL alone is not proof that subtitle reuse is permitted.
