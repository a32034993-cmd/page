# Lumina Focus Studio and Chronos Flow

Chronos Flow is a personal schedule and task workspace for turning a busy day into a clear, workable plan. It helps users see where their time is going, decide what matters next, reserve focus time, and finish the day with a concise progress summary.

## Features

- **Daily command dashboard:** See today's schedule, task completion, estimated workload, available deep-work time, and focus activity at a glance.
- **Schedule planning:** Add events, view the day on a 24-hour timeline, identify open time, and ask the app to suggest the next available 60-minute slot.
- **Task prioritization:** Organize work in an Eisenhower-style priority matrix, manage subtasks, and timebox a task into an open schedule slot.
- **Focus sessions:** Run 10-, 25-, or 50-minute Pomodoro sessions, link a session to a task, and track completed focus sessions.
- **Focus environment:** Generate adjustable brown noise with the Web Audio API, directly in the browser.
- **Daily wrap-up:** Generate a Markdown stand-up summary from the day's work and copy it for sharing.
- **Export and backup:** Download calendar events as iCalendar (`.ics`), back up app data as JSON, or download the standalone HTML app.
- **Personal preferences:** Switch between English and Traditional Chinese, light and dark themes, and standard or larger text.
- **Local-first storage:** App state is saved in the browser, so the core planner works without signing in.
- **Optional Firebase sync:** Sign in with Google and opt in to syncing this browser's state to the signed-in user's private Firestore document. The app asks before uploading local state or replacing it with an existing cloud copy.

## Run the app

Open `chronos_flow_v2_executive_edition.html` from an HTTPS site or a local web server. Firebase's browser modules and Google sign-in require an HTTP(S) origin; opening the file directly keeps the app in local-only mode.

## Firebase setup

- Firebase project: `project-2081971449067615714`
- Firestore database: `(default)`, Enterprise Native mode, `asia-east1` (Taiwan)
- User state path: `users/{uid}/appState/current`
- Security rules: [`firestore.rules`](firestore.rules)
- Firebase CLI project/config files: [`firebase.json`](firebase.json), [`.firebaserc`](.firebaserc)
- Production site: <https://a32034993-cmd.github.io/page/>
- Authorized domain host: `a32034993-cmd.github.io` (Firebase uses the host only, without `/page/`).

Cloud sync is opt-in. A user must sign in and enable sync before app state is uploaded. Firestore rules restrict each account to its own current-state document and reject payloads larger than 700,000 characters.

## Lumina Focus Studio AI and cloud setup

`lumina_focus_studio.html` uses the registered Web App in the Firebase project above. Google sign-in is used for optional Firestore sync. When the user enables sync, Lumina stores one private state document at `users/{uid}/luminaFocus/current`; the personal Gemini API key is excluded. Firestore rules allow only that user to read or update their document.

The default AI mode is the authenticated `generateAI` Firebase callable in `functions/index.js`. It requires Google sign-in, limits each account to 10 requests per minute, and reads `GEMINI_API_KEY` from Cloud Secret Manager. The Gemini key is never sent to the browser or stored in this repository. The optional personal-key mode stores a key only in that browser and sends it directly to Google's API; the optional proxy mode uses a URL you provide.

Before the built-in AI can respond, set the `GEMINI_API_KEY` Functions secret and deploy the function. Functions deployment requires a Firebase Blaze plan:

```sh
firebase login
firebase functions:secrets:set GEMINI_API_KEY --project project-2081971449067615714
firebase deploy --only functions --project project-2081971449067615714
firebase functions:list --project project-2081971449067615714
```

The deploy command must list `generateAI`. Do not put the secret in HTML, GitHub variables, or chat. The optional `.github/workflows/deploy-firebase-functions.yml` workflow also supports deployment using Google Cloud Workload Identity Federation; configure `GCP_WIF_PROVIDER` and `GCP_FIREBASE_DEPLOYER` as repository variables first.

The GitHub Pages workflow at `.github/workflows/deploy-pages.yml` publishes `lumina_focus_studio.html` as the site's `index.html` whenever changes reach the `main` branch.

## Technology

Vanilla HTML, CSS, and JavaScript with Firebase's modular Web SDK loaded from Google's CDN. No build step is required.

