# Privacy note

## Bring your own key mode

- Your RapidAPI, OpenAI, and DeepSeek keys are entered by you in the extension options page.
- The extension stores these keys in `chrome.storage.local` on your device. They are not included in this repository and are not stored in Chrome Sync.
- The extension sends the current canonical YouTube watch URL to the RapidAPI transcript endpoint you configure.
- The resulting transcript and video URL are sent to the model provider you select to generate a learning brief.

## Hosted mode

Hosted mode is not a deployed public service in this repository. When it is deployed, the YouTube Sensei backend must:

- authenticate users through a documented email sign-in flow;
- keep provider keys on the server, never in the extension bundle;
- validate video URLs and enforce the daily quota server-side;
- disclose which providers receive transcript content;
- provide a way to delete account-linked learning data.

## What this extension does not do

This extension does not include analytics, advertising, or a bundled provider key. It does not upload your API key to YouTube Sensei in BYOK mode.

Do not enter a key into an untrusted fork or a modified build you have not reviewed.
