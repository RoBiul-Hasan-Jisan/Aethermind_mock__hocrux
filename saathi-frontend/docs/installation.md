# Installation

## Prerequisites

| Requirement | Version | Why |
| --- | --- | --- |
| Node.js | **20.19+** or **22.12+** | Vite 8 declares `^20.19.0 \|\| >=22.12.0`; older 20.x fails at startup |
| npm | 10+ (ships with Node 22) | Lockfile is `package-lock.json` |
| Browser | Any current evergreen browser | Uses `localStorage` and `useSyncExternalStore` |

No database, environment variables, API keys or backend services are needed. There is no `.env` file. The only external request is for web fonts (see [troubleshooting](#troubleshooting)).

## Setup

```bash
# 1. Clone
git clone https://github.com/RoBiul-Hasan-Jisan/Aethermind_mock__hocrux.git
cd Aethermind_mock__hocrux/saathi-frontend

# 2. Install dependencies (use the lockfile)
npm ci            # or: npm install

# 3. Start the dev server
npm run dev
```

The dev server prints `Local: http://localhost:3000/`. Open it, pick a role, and you are in.

The TanStack router plugin generates `src/routeTree.gen.ts` on `dev` and `build`. Do not edit it by hand, and expect it to change when you add a route file.

## Verify it works

```bash
npm test            # Vitest: domain rules, scheduling, route matching
npm run build       # production build into .output/
```

Then in the browser:

1. On the landing page choose **Login**, then **Patient** under *Quick role demo*. The dashboard shows *My care journey*.
2. Open **My Care Passport**. A QR code, an emergency card and a timeline are shown.
3. Click **Reset demo** in the top bar. State returns to the seed.

If all three work, the install is healthy. Continue with the [5-minute demo](usage.md#5-minute-demo).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR on port 3000 |
| `npm run build` | Production build (client and Nitro server) into `.output/` |
| `npm run build:dev` | Same, in development mode |
| `npm start` | Run the built server: `node .output/server/index.mjs` |
| `npm run preview` | Preview the build through Vite |
| `npm test` | `vitest run` once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run lint` | ESLint over the project |
| `npm run format` | Prettier write (see [lint and formatting](testing.md#1-lint-and-formatting) before running it on the whole tree) |

## Production build

```bash
npm run build
npm start          # Listening on http://localhost:3000/
```

Output lives in `.output/` (`server/` and `public/`) and is git-ignored. Because all data is client-side, the server needs no configuration and holds no state. The published prototype is hosted on Vercel at <https://saathi-frontend-two.vercel.app>.

## Resetting local state

All state is in your browser's `localStorage`. To start clean:

- Click **Reset demo** in the app, or
- In DevTools run `localStorage.clear()` and reload.

Keys used: `saathi.hospital.v1`, `saathi.session.v1`, `saathi.lang.v1`, `saathi.dashboard-theme`, `saathi-large-text`.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Vite refuses to start and reports an unsupported Node.js version | Upgrade Node, for example `nvm install 22` |
| Port 3000 already in use | Stop the other process, or run `npx vite dev --port 3001` |
| Blank page or stale data after pulling new code | Saved state from an older seed. Click **Reset demo** or clear `localStorage` |
| Data does not appear in another browser or device | By design: state is per browser. There is no server sync |
| `routeTree.gen.ts` shows in `git diff` | Expected after adding or renaming a route file; commit it |
| Fonts look different offline | Inter and Plus Jakarta Sans load from Google Fonts. Without a connection the UI falls back to system fonts, which is expected |
| Theme or language reverts after a reset | **Reset demo** restores the seed data only. Theme and language keys are separate; clear them with `localStorage.clear()` |
