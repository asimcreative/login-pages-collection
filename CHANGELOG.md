# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Security

- The local preview server (`npm start`, `scripts/serve.mjs`) served hidden files such as `/.git/config` and `/.git/HEAD`, also when the dot was hidden behind an encoded backslash (`/%5C.git%5Cconfig`). Any path with a segment that starts with a dot now gets 404. The server already listened on 127.0.0.1 only, so this was reachable from the same machine, not the network.

### Fixed

- SMS code verification: pasting a code written with a space or a dash (`123 456`) lost its last digit, because `maxlength="6"` cut the paste before the script removed the separator. The input no longer has `maxlength`; the script still keeps six digits.

## 1.1.1 - 2026-12-21

### Fixed

- Two-step verification: a whole code pasted while another box than the first had focus was cut off (`123456` pasted into box 3 gave `1234` in the last four boxes). A complete code now always fills every box.
- The "Resend code" countdown stopped while the page was in the background, so a visitor who opened the SMS app came back to a timer that had hardly moved. It now follows the clock. The copies in `pages/` are synced.
- `AuthKit.isEmail()` now accepts an internationalised top-level domain in its ASCII (punycode) form, such as `user@example.xn--p1ai`. Before, only letters were allowed in the last label, so the same address was accepted as `user@example.рф` but rejected in punycode. The copies in `pages/` are synced.

## 1.1.0 - 2026-12-17

### Security

- GitHub Pages no longer publishes the designs in `pages/`. A browser safety filter flagged the `github.io` host for deceptive pages, and realistic sign-in pages are the likely reason. The site is now deployed by a GitHub Actions workflow (`.github/workflows/pages.yml`) that publishes only the gallery, its assets and the screenshots, and fails if a published file has a password input. The designs stay in the repository for download.

### Changed

- The gallery shows a real screenshot of each design (light theme, `docs/<design>.webp`) with a "View the HTML source" link to GitHub and a link to download the repository ZIP, instead of linking to live pages. The gallery no longer loads the shared kit; it has its own small theme switch.
- New tests check the screenshots, the source and download links, and that the gallery has no forms, password inputs or links into `pages/`. `docs/screenshot.png` shows the new gallery.

## 1.0.1 - 2026-12-16

### Security

- Realistic sign-in pages on a shared `github.io` host can be mistaken for phishing (a browser safety filter flagged the host). Every demo page with a password field (8 designs) now starts with a visible "Demo page. This form does not send any data." banner (`.ak-demo-banner` in `auth-kit.css`, with an Urdu line on the bilingual design) and has `<meta name="robots" content="noindex">`. The gallery and the pages without a password field stay indexable.

### Changed

- New tests check the banner, the `noindex` tag, and that every demo form keeps `action="#"` and is handled by `AuthKit`, which cancels the submit. The README explains how to remove the demo-only parts when you use a design.

## 1.0.0 - 2026-12-16

### Added

- Twelve self-contained designs: classic login, create account, forgot password, SMS code verification, magic link, two-step verification, split screen, glassmorphism, minimal, SSO and social buttons, Urdu and English RTL, dark neon.
- Shared kit (`shared/auth-kit.js`, `shared/auth-kit.css`) with accessible validation driven by HTML attributes, password show/hide toggles, a password strength meter, one-digit-per-box code input with paste and keyboard support, a focus-safe resend countdown and a light/dark switch.
- Gallery page with CSS-drawn previews, a filter by page type, and SEO and Open Graph tags.
- `npm run sync` to copy the shared kit into every design folder.
- `npm test`: html-validate on every page, unit tests for the validation and code-input logic, and site checks for links, external requests, labels and page basics.
