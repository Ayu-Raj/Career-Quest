# Career Quest

A playable pixel-art resume built with React, TypeScript, and Vite. Visitors run through Ayush's career, hit `?` blocks to collect skills, squash bugs, and dive into pipes. Each pipe drops into a shaft where the story for that job, the skills or the awards is written on the wall; visitors climb down the rope to read it (↓, mouse wheel or swipe) and swing to grab coins. A Quick view menu gives the same content without playing. All content comes from the resume PDF in the project root (`src/data/resume.ts`).

## Run locally

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To review on a phone, connect both devices to the same network and open the network address printed by Vite. Firewall or network restrictions may prevent access.

## Build and deploy

```sh
npm run build
npm run preview
```

The production files are written to `dist/`. Vite uses relative asset paths, so the build works for both a `username.github.io` site and a project repository subpath.

Push the project to GitHub and select **Settings > Pages > Build and deployment > Source > GitHub Actions**. The included workflow builds and deploys pushes to `main`; it can also be started manually from the Actions tab. The resume PDF in the project root is bundled automatically.

## Artwork

All pixel art (character, tiles, background) is drawn in code in `src/game/sprites.ts`, so there are no third-party image assets. The level layout is in `src/game/level.ts`.