# Lumina Focus Studio

Lumina Focus Studio is a local-first focus timer and planning space. It includes Google sign-in through Firebase Authentication. Focus records and preferences stay in the current browser; this version does not sync data between devices.

The home page includes a built-in focus assistant. It turns a goal into an editable session plan using local fallback logic, so it remains available without a cloud AI service.

## Publish

The GitHub Pages workflow publishes `lumina_focus_studio.html` as the site `index.html` whenever changes reach `main`.

## Google sign-in

The app uses the Firebase web app configuration in `lumina_focus_studio.html`. Google sign-in must be enabled for the Firebase project, and the production website domain must be an authorized domain in Firebase Authentication.

## Other app

`chronos_flow_v2_executive_edition.html` is the separate Chronos Flow schedule planner.