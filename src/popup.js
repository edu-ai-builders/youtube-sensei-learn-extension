const DEFAULTS = Object.freeze({
  learnBaseUrl: "https://youtube-sensei.com/learn",
  mode: "hosted"
});

const status = document.querySelector("#video-status");
const quotaStatus = document.querySelector("#quota-status");
const generateButton = document.querySelector("#generate-button");
const learnButton = document.querySelector("#learn-button");
const copyButton = document.querySelector("#copy-button");
const briefElement = document.querySelector("#brief");
const settingsLink = document.querySelector("#settings-link");
let currentVideoUrl = null;
let learnBaseUrl = DEFAULTS.learnBaseUrl;

function canonicalYouTubeWatchUrl(value) {
  const url = new URL(value);
  if (!["www.youtube.com", "youtube.com"].includes(url.hostname) || url.pathname !== "/watch") return null;
  const videoId = url.searchParams.get("v");
  if (!videoId || !/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) return null;
  return `https://www.youtube.com/watch?v=${videoId}`;
}

function buildLearnUrl(videoUrl) {
  const destination = new URL(learnBaseUrl);
  destination.searchParams.set("videoUrl", videoUrl);
  destination.searchParams.set("source", "chrome_extension");
  return destination.toString();
}

function addList(title, values) {
  if (!values?.length) return "";
  const items = values.map((value) => `<li>${escapeHtml(typeof value === "string" ? value : `${value.term}: ${value.meaning}`)}</li>`).join("");
  return `<h3>${title}</h3><ul>${items}</ul>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
}

function renderBrief(brief) {
  briefElement.hidden = false;
  briefElement.innerHTML = `
    <h2>${escapeHtml(brief.learning_focus)}</h2>
    <p>${escapeHtml(brief.summary)}</p>
    ${addList("Key ideas", brief.key_ideas)}
    ${addList("Useful language", brief.vocabulary)}
    ${addList("Practice", brief.practice)}
  `;
}

async function initialize() {
  const settings = await chrome.storage.local.get(DEFAULTS);
  learnBaseUrl = settings.learnBaseUrl || DEFAULTS.learnBaseUrl;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentVideoUrl = tab?.url ? canonicalYouTubeWatchUrl(tab.url) : null;

  if (!currentVideoUrl) {
    status.textContent = "Open a standard YouTube video page first.";
    return;
  }

  status.textContent = "Ready to learn from this YouTube video.";
  if (settings.mode === "hosted") quotaStatus.textContent = "Sign in to use your 3 hosted briefs today.";
  generateButton.disabled = false;
  learnButton.disabled = false;
  copyButton.disabled = false;
}

generateButton.addEventListener("click", async () => {
  if (!currentVideoUrl) return;
  generateButton.disabled = true;
  status.textContent = "Preparing your learning brief…";
  quotaStatus.textContent = "";
  try {
    const result = await chrome.runtime.sendMessage({ type: "GENERATE_BRIEF", videoUrl: currentVideoUrl });
    if (!result?.ok) throw new Error(result?.error || "Could not generate a learning brief.");
    renderBrief(result.brief);
    quotaStatus.textContent = result.remainingToday == null ? "Using your own API credentials." : `${result.remainingToday} hosted brief(s) remaining today.`;
    status.textContent = "Your learning brief is ready.";
  } catch (error) {
    status.textContent = error.message;
    if (/sign in/i.test(error.message)) quotaStatus.textContent = "Open Extension settings and choose Sign in with email.";
  } finally {
    generateButton.disabled = !currentVideoUrl;
  }
});

learnButton.addEventListener("click", async () => {
  if (currentVideoUrl) await chrome.tabs.create({ url: buildLearnUrl(currentVideoUrl) });
});

copyButton.addEventListener("click", async () => {
  if (!currentVideoUrl) return;
  await navigator.clipboard.writeText(currentVideoUrl);
  copyButton.textContent = "Copied";
});

settingsLink.addEventListener("click", (event) => {
  event.preventDefault();
  chrome.runtime.openOptionsPage();
});

initialize().catch(() => { status.textContent = "Could not read the current tab."; });
