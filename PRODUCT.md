# QR code generator

<!-- impeccable:product-schema 1 -->

## Platform
web

## Stack
React + TypeScript + Vite, selected by the user. Code-first workflow selected by the user.

## Product Purpose
Generate a static QR code from a website URL, customize it, and copy or download a high-resolution PNG.

## Capabilities and Constraints
- Live QR preview and website URL validation.
- No gradients. Each customization has a default and 3–5 predefined options.
- Presets for color, background, code pattern, corner frames, corner centers, corner color, logo size, logo backing, outer margin, and export resolution.
- Optional PNG, JPEG, WebP, or SVG logo upload.
- Copy PNG and download PNG at the chosen resolution: 512, 1024, 2048 (default), or 4096 pixels.
- Default settings, reset, responsive layout, and keyboard-accessible controls.
- System light/dark theme by default, using the same colors as the user's portfolio.
- GitHub Pages deployment at https://sakunah.com/qr-gen/, built and published automatically from the sakunaharinda/qr-gen repository on each push to main. It inherits the portfolio's custom domain; source and deployment are owned by this repository.

## Brand Commitments
Use the existing portfolio visual system at ../sakunaharinda.github.io/index.html: Manrope typography, ivory and burgundy light palette, plum and rose dark palette, floating liquid-glass header, pill controls, and mobile navigation dock where useful. Preserve these exact theme and glass tokens. No gradients anywhere; glass highlights use inset edges instead of the portfolio's gradient sheen.

## Product Principles
- Make the QR output the focus of the editor.
- Offer a small set of visual choices with clear defaults.
- Keep destination URLs and logos in the browser.
- Keep QR colors stable when the interface theme changes.

## Evidence on Hand
The portfolio source is available locally. This repository initially contains only README.md; there is no incumbent app interface or product logo.
