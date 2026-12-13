# Lumina Focus Studio

Lumina Focus Studio is a local-first focus timer and planning space. It includes Google sign-in through Firebase Authentication. Focus records stay in the current browser by default. After Google sign-in, users can explicitly enable private Firestore sync between their devices.

The home page includes a built-in focus assistant. It turns a goal into an editable session plan using local fallback logic, so it remains available without a cloud AI service. Firestore stores one private document per signed-in user at `users/{uid}/luminaFocus/current`. The app asks before uploading local data or replacing it with cloud data. Cloud Functions and remote AI are not part of this app.

## Publish

The GitHub Pages workflow publishes `lumina_focus_studio.html` as the site `index.html` whenever changes reach `main`.

## Firebase setup

The existing Firestore Enterprise database `default` in `asia-east1` (Taiwan) is configured in `firebase.json`. The database rules were published in Firebase Console. Automatic rule deployment is not enabled because the repository's deployment identity lacks Firebase Rules permissions; use an authorized Firebase CLI account or Firebase Console when changing rules. Firestore has free daily quotas; usage beyond free quota can incur charges.

## Google sign-in

The app uses the Firebase web app configuration in `lumina_focus_studio.html`. Google sign-in must be enabled for the Firebase project, and the production website domain must be an authorized domain in Firebase Authentication.

## Other app

`chronos_flow_v2_executive_edition.html` is the separate Chronos Flow schedule planner.
