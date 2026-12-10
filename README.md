# QR code generator

A browser-based website QR editor built with React, TypeScript, and Vite.

## Run locally

Requires Node.js 22.12+ (or 20.19+).

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, normally http://127.0.0.1:5173.

```sh
npm run build
npm run preview
```

The production site is generated in `dist/`. Assets use relative build paths so the app can be hosted at the root or under a subdirectory. No server, accounts, API keys, or external font requests are required.

## GitHub Pages deployment

Public URL: https://sakunah.com/qr-gen/.

The app is deployed directly from [sakunaharinda/qr-gen](https://github.com/sakunaharinda/qr-gen) using GitHub Actions. GitHub Pages inherits the `sakunah.com` custom domain from the account's portfolio site and publishes this project at `/qr-gen/`. This project does not need a `CNAME` file or separate DNS records.

Every push to `main` runs `.github/workflows/deploy-pages.yml`: it installs locked dependencies, runs the unit tests, builds the app, and publishes `dist/` to the `github-pages` environment. The workflow can also be run manually from the Actions tab. Repository Settings → Pages must use **GitHub Actions** as its source.

Build with the deployment path embedded in asset URLs:

```sh
npm run build:pages
```

To publish an update, commit the source changes and push `main` to `origin`. Do not copy build files into the portfolio repository. The deployed `deployment.json` records the source repository and commit used by the workflow.

Verify a deployed version with:

```sh
QR_PAGES_URL=https://sakunah.com/qr-gen/ npm run test:pages
```

The same smoke test can target any local static server serving the compiled app at `/qr-gen/`.

## Features

- Website URL validation, with automatic `https://` when omitted.
- Live preview and three customization tabs: Style, Colors, and Logo.
- Liquid-glass header and controls, a segmented customization menu, and a mobile dock for Style, Colors, Logo, and Preview.
- Four code patterns; three corner-frame and corner-center styles; five code and corner colors; three backgrounds and margins.
- Local PNG, JPEG, WebP, or SVG logo upload, with three visible sizes, a hidden option, and three backing choices.
- No gradients or fine-tuning sliders. Each customization starts with a default and uses 3–5 preset options.
- PNG download or clipboard copy at 512, 1024, 2048 (default), or 4096 pixels.
- System theme by default, with persistent Light and Dark overrides. Interface theme changes never alter exported QR colors.
- Responsive layout, native radio groups, keyboard tabs, visible focus, and reduced-motion support.
- Opaque surface fallbacks for reduced transparency, high contrast, or browsers without backdrop blur.

URLs and uploaded logos stay in memory in the browser tab. Only the theme preference is saved to local storage. QR codes encode the destination directly and have no tracking redirect or application expiry. Image clipboard support requires a secure context (HTTPS or localhost) and browser clipboard permission; download remains available if copying is unsupported or blocked.

For transparent exports, place the code on a plain light background. Scan-test the final code before printing, particularly when combining a logo with custom shapes.

## Validation

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

The browser tests check actual PNG decoding across pattern and finder combinations, logos, palettes, transparency, and export resolutions; they also cover URL states, keyboard navigation, system theme changes, logo uploads, downloads, and clipboard success/failure. Desktop and mobile captures in both themes are written to `.impeccable/review/`.

## Credits

QR encoding uses [node-qrcode](https://github.com/soldair/node-qrcode). Icons use [Lucide](https://lucide.dev). Manrope is distributed under the SIL Open Font License; see `public/licenses/Manrope-OFL.txt`.

The interface was developed using Impeccable and Unslop. Unslop is by [Damir Sokolovsky (@heydamir)](https://heydamir.design/unslop), licensed under CC BY 4.0. Its design guidance was applied to spacing, typography, controls, and motion.
