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

function toKebabCase(value) {
  return value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

const fields = Object.fromEntries(Object.keys(DEFAULTS).map((key) => [key, document.querySelector(`#${toKebabCase(key)}`)]));
const status = document.querySelector("#save-status");
const mode = document.querySelector("#mode");
const hostedSettings = document.querySelector("#hosted-settings");
const byokSettings = document.querySelector("#byok-settings");

function refreshMode() {
  const hosted = mode.value === "hosted";
  hostedSettings.hidden = !hosted;
  byokSettings.hidden = hosted;
}

async function load() {
  const settings = await chrome.storage.local.get(DEFAULTS);
  for (const [key, value] of Object.entries(settings)) if (fields[key]) fields[key].value = value;
  refreshMode();
}

document.querySelector("#save-button").addEventListener("click", async () => {
  try {
    const settings = Object.fromEntries(Object.entries(fields).map(([key, element]) => [key, element?.value.trim()]));
    for (const key of ["learnBaseUrl", "hostedApiBaseUrl"]) {
      const url = new URL(settings[key]);
      if (url.protocol !== "https:" && url.hostname !== "localhost") throw new Error("Use an HTTPS URL.");
      settings[key] = url.toString().replace(/\/$/, "");
    }
    if (settings.mode !== "hosted" && (!settings.rapidApiUrl || !settings.rapidApiKey)) throw new Error("Bring-your-own-key mode needs a RapidAPI URL and key.");
    if (settings.mode === "openai" && !settings.openaiApiKey) throw new Error("Add your OpenAI API key.");
    if (settings.mode === "deepseek" && !settings.deepseekApiKey) throw new Error("Add your DeepSeek API key.");
    const origins = [settings.hostedApiBaseUrl, settings.rapidApiUrl].filter(Boolean).map((value) => `${new URL(value).origin}/*`);
    for (const origin of origins) {
      const alreadyGranted = await chrome.permissions.contains({ origins: [origin] });
      if (!alreadyGranted && !(await chrome.permissions.request({ origins: [origin] }))) {
        throw new Error("Permission is needed to call the configured API.");
      }
    }
    await chrome.storage.local.set(settings);
    status.textContent = "Saved.";
  } catch (error) {
    status.textContent = error.message || "Check your settings.";
  }
});

mode.addEventListener("change", refreshMode);

document.querySelector("#sign-in-button").addEventListener("click", async () => {
  const result = await chrome.runtime.sendMessage({ type: "SIGN_IN" });
  status.textContent = result?.ok ? "Signed in. You can now use hosted briefs." : (result?.error || "Could not sign in.");
});

document.querySelector("#sign-out-button").addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "SIGN_OUT" });
  status.textContent = "Signed out.";
});

load();
