# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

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
