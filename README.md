# BRITUME WORLD — recovery package

This ZIP is a clean recovery copy of the BRITUME WORLD frontend. It restores the known React/Vite project structure, retains the existing light deep-neumorphism interface and chat preview, and avoids adding new live-service connections.

## What was repaired
- Corrected the Vite base path for the GitHub Pages project site: `/BRITUME-WORLD/`. This prevents built JavaScript and CSS assets from being requested from the wrong root path on the live project URL.
- Added an app-level error boundary. If a screen throws a runtime error, the app shows a recovery screen instead of a blank page.
- Kept Weather and Load-shedding screens isolated as clearly labelled placeholders. No unreliable external API is called from app startup.
- Kept Chat as a local interface preview. Messages and groups are not represented as live or cloud-connected.
- Preserved the existing app pages, navigation, assets, dependencies and light neumorphic design.

## Replace the project
1. Download and extract this ZIP.
2. Open the extracted `BRITUME-WORLD-APP-RECOVERY` folder.
3. Upload/replace the files in your GitHub repository with the contents of this folder. Do not upload the outer ZIP itself.
4. Let GitHub Actions finish deploying.
5. Open `https://vortexofpossibilities-cmyk.github.io/BRITUME-WORLD/`.

## Run locally
Requires Node.js LTS.

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

## Important
This package is a frontend recovery copy; it does not modify Supabase, database tables, storage, secrets, GitHub settings, or the already deployed website by itself. It does not delete user data. Weather, electricity schedules, real-time chat, accounts, marketplace payments and voice calls must be connected and tested separately, one feature at a time. Do not describe the current preview as a live service.
