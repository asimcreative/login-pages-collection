# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## 1.0.0 - 2026-12-16

### Added

- Twelve self-contained designs: classic login, create account, forgot password, SMS code verification, magic link, two-step verification, split screen, glassmorphism, minimal, SSO and social buttons, Urdu and English RTL, dark neon.
- Shared kit (`shared/auth-kit.js`, `shared/auth-kit.css`) with accessible validation driven by HTML attributes, password show/hide toggles, a password strength meter, one-digit-per-box code input with paste and keyboard support, a focus-safe resend countdown and a light/dark switch.
- Gallery page with CSS-drawn previews, a filter by page type, and SEO and Open Graph tags.
- `npm run sync` to copy the shared kit into every design folder.
- `npm test`: html-validate on every page, unit tests for the validation and code-input logic, and site checks for links, external requests, labels and page basics.
