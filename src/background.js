const SETTINGS_KEY = "ytsSettings";
const TOKEN_KEY = "ytsHostedAccessToken";
const DEFAULTS = Object.freeze({
  learnBaseUrl: "https://youtube-sensei.com/learn",
  hostedApiBaseUrl: "https://youtube-sensei.com",
  mode: "hosted",
  rapidApiUrl: "",
  rapidApiKey: "",
  openaiApiKey: "",
  openaiModel: "gpt-5.6",
  deepseekApiKey: "",
  deepseekModel: "deepseek-chat"
});

const BRIEF_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    learning_focus: { type: "string" },
    summary: { type: "string" },
    key_ideas: { type: "array", items: { type: "string" } },
    vocabulary: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: { term: { type: "string" }, meaning: { type: "string" }, context: { type: "string" }, why_it_matters: { type: "string" } },
        required: ["term", "meaning", "context", "why_it_matters"]
      }
    },
    practice: { type: "array", items: { type: "string" } }
  },
  required: ["learning_focus", "summary", "key_ideas", "vocabulary", "practice"]
};

async function getSettings() {
  const stored = await chrome.storage.local.get(DEFAULTS);
  return { ...DEFAULTS, ...stored, ...(stored[SETTINGS_KEY] || {}) };
}

function getVideoId(videoUrl) {
  const url = new URL(videoUrl);
  const videoId = url.searchParams.get("v");
  if (!videoId || !/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) throw new Error("This is not a valid YouTube watch URL.");
  return videoId;
}

async function responseJson(response, provider) {
  if (response.ok) return response.json();
  const message = await response.text();
  throw new Error(`${provider} request failed (${response.status}): ${message.slice(0, 240)}`);
}

function transcriptFromPayload(payload) {
  const possible = [payload?.transcript, payload?.captions, payload?.data?.transcript, payload?.data?.captions, payload?.data, payload];
  for (const candidate of possible) {
    if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
    if (Array.isArray(candidate)) {
      const text = candidate.map((item) => typeof item === "string" ? item : item?.text || item?.content || item?.caption || item?.transcript || item?.snippet?.text || "").filter(Boolean).join(" ");
      if (text.trim()) return text.trim();
    }
  }
  throw new Error("The RapidAPI response did not contain a recognizable transcript. Check the selected endpoint in Settings.");
}

async function fetchTranscript(settings, videoUrl) {
  if (!settings.rapidApiUrl || !settings.rapidApiKey) throw new Error("Add your RapidAPI transcript URL and key in Extension settings.");
  const videoId = getVideoId(videoUrl);
  const endpoint = settings.rapidApiUrl.replaceAll("{videoId}", encodeURIComponent(videoId)).replaceAll("{videoUrl}", encodeURIComponent(videoUrl));
  const endpointUrl = new URL(endpoint);
  const response = await fetch(endpointUrl, {
    headers: { "X-RapidAPI-Key": settings.rapidApiKey, "X-RapidAPI-Host": endpointUrl.host }
  });
  return transcriptFromPayload(await responseJson(response, "RapidAPI"));
}

function learningInstructions() {
  return "You are YouTube Sensei, a careful English-learning coach. Use only the supplied transcript. Produce a concise learning brief for an intermediate English learner. Do not invent quotes, facts, or vocabulary context. Return the requested JSON schema.";
}

function learningInput(videoUrl, transcript) {
  return `Video URL: ${videoUrl}\n\nTranscript:\n${transcript.slice(0, 28000)}`;
}

async function generateWithOpenAI(settings, videoUrl, transcript) {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${settings.openaiApiKey}` },
    body: JSON.stringify({
      model: settings.openaiModel,
      store: false,
      instructions: learningInstructions(),
      input: learningInput(videoUrl, transcript),
      text: { format: { type: "json_schema", name: "learning_brief", strict: true, schema: BRIEF_SCHEMA } }
    })
  });
  const data = await responseJson(response, "OpenAI");
  if (data.status !== "completed" || !data.output_text) throw new Error("OpenAI did not return a completed learning brief.");
  return JSON.parse(data.output_text);
}

async function generateWithDeepSeek(settings, videoUrl, transcript) {
  const response = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${settings.deepseekApiKey}` },
    body: JSON.stringify({
      model: settings.deepseekModel,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `${learningInstructions()} JSON keys must be learning_focus, summary, key_ideas, vocabulary, practice.` },
        { role: "user", content: learningInput(videoUrl, transcript) }
      ]
    })
  });
  const data = await responseJson(response, "DeepSeek");
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("DeepSeek did not return a learning brief.");
  return JSON.parse(content);
}

async function generateHosted(settings, videoUrl) {
  const { [TOKEN_KEY]: token } = await chrome.storage.local.get(TOKEN_KEY);
  if (!token) throw new Error("Please sign in with email before using hosted learning briefs.");
  const response = await fetch(`${settings.hostedApiBaseUrl}/v1/extension/learning-brief`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ video_url: videoUrl })
  });
  return responseJson(response, "YouTube Sensei");
}

async function signIn() {
  const settings = await getSettings();
  const redirectUrl = chrome.identity.getRedirectURL("auth");
  const authUrl = new URL(`${settings.hostedApiBaseUrl}/v1/extension/auth/start`);
  authUrl.searchParams.set("redirect_uri", redirectUrl);
  const resultUrl = await chrome.identity.launchWebAuthFlow({ url: authUrl.toString(), interactive: true });
  const token = new URL(resultUrl).hash.match(/(?:^#|&)access_token=([^&]+)/)?.[1];
  if (!token) throw new Error("Sign-in completed without an extension access token.");
  await chrome.storage.local.set({ [TOKEN_KEY]: decodeURIComponent(token) });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    if (message.type === "SIGN_IN") {
      await signIn();
      return { ok: true };
    }
    if (message.type === "SIGN_OUT") {
      await chrome.storage.local.remove(TOKEN_KEY);
      return { ok: true };
    }
    if (message.type === "GENERATE_BRIEF") {
      const settings = await getSettings();
      if (settings.mode === "hosted") {
        const hosted = await generateHosted(settings, message.videoUrl);
        return { ok: true, brief: hosted.brief, remainingToday: hosted.remaining_today };
      }
      const transcript = await fetchTranscript(settings, message.videoUrl);
      const brief = settings.mode === "openai" ? await generateWithOpenAI(settings, message.videoUrl, transcript) : await generateWithDeepSeek(settings, message.videoUrl, transcript);
      return { ok: true, brief, remainingToday: null };
    }
    return { ok: false, error: "Unknown request." };
  })().then(sendResponse).catch((error) => sendResponse({ ok: false, error: error.message || "Something went wrong." }));
  return true;
});
