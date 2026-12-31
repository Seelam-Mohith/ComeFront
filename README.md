# Come Front — 2027 Goal Tracker

Live site: https://come-front.vercel.app/

A dark-themed React + Vite app for tracking fitness and career goals through 2027, with a daily calendar and optional Supabase sync.

## Run locally

1. Install Node.js 18+.
2. In this folder, run `npm install`.
3. Run `npm run dev`.
4. Open the local URL printed by Vite.

## Included
- Overview dashboard with year-to-date metrics and a 12-month timeline.
- Individual fitness targets: starting/target weight, gym sessions per month, daily steps.
- Individual career targets: current/target salary, skills, learning hours, certifications, projects and applications.
- Daily calendar for workouts, steps, learning, applications, weight and notes, plus a monthly check-in summary.
- Account sign-in modal with optional Supabase Auth and shared-workspace sync (`.env.example`, `supabase/`).
- Editable names and targets.
- Responsive layout for desktop and mobile.
- Automatic save to browser localStorage and JSON backup export.

## Notes
- Data is stored locally in the browser. It is not automatically shared between different devices or browsers.
- Replace the sample names and targets in Goals & Setup before using it.
- This is a frontend starter; add authentication and a shared database (for example, Supabase or Firebase) if both partners need live syncing across devices.
