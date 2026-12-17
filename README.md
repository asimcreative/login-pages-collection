# Login Pages Collection: 12 free HTML login and sign-up page templates

Login Pages Collection is a free, open-source set of twelve accessible **login, sign-up, password reset, OTP, magic link and two-factor** page templates in plain HTML, modern CSS and vanilla JavaScript for developers who need a ready-made sign-in screen for a web app, admin panel or SaaS. Every design is one self-contained folder with client-side validation built in. No frameworks, no CDN, no build step, no backend. Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

**Gallery of screenshots:** <https://asimcreative.github.io/login-pages-collection/> · **Download:** [ZIP](https://github.com/asimcreative/login-pages-collection/archive/refs/heads/main.zip) or `git clone https://github.com/asimcreative/login-pages-collection.git`

The login and sign-up templates are not published as live pages, so they can't be mistaken for a real sign-in page; download the repository or open the files locally to try them.

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![No dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen.svg)
![HTML, CSS, JS](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JS-orange.svg)
[![CI](https://github.com/asimcreative/login-pages-collection/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/login-pages-collection/actions/workflows/ci.yml)

![Login Pages Collection gallery showing screenshots of the classic login, create account, forgot password, SMS code, magic link and two-step verification designs](docs/screenshot.png)

## The designs

| # | Design | What it shows | Screenshot | Source |
|---|--------|---------------|------------|--------|
| 1 | Classic login | Centered card, email + password, show/hide toggle, remember me | [screenshot](docs/classic-login.webp) | [pages/classic-login/](pages/classic-login/index.html) |
| 2 | Create account | Sign-up with live password strength meter, checklist, confirm password, terms | [screenshot](docs/register.webp) | [pages/register/](pages/register/index.html) |
| 3 | Forgot password | Reset request, "check your inbox" view, resend countdown | [screenshot](docs/forgot-password.webp) | [pages/forgot-password/](pages/forgot-password/index.html) |
| 4 | SMS code verification | One real `autocomplete="one-time-code"` input drawn as six boxes, auto-submit | [screenshot](docs/otp-verification.webp) | [pages/otp-verification/](pages/otp-verification/index.html) |
| 5 | Magic link | Passwordless email sign-in, envelope opens on success | [screenshot](docs/magic-link.webp) | [pages/magic-link/](pages/magic-link/index.html) |
| 6 | Two-step verification | Six code boxes: auto-advance, paste, Backspace, arrow keys, recovery code mode | [screenshot](docs/two-factor.webp) | [pages/two-factor/](pages/two-factor/index.html) |
| 7 | Split screen | SVG landscape and testimonial beside the form, stacks on phones | [screenshot](docs/split-screen.webp) | [pages/split-screen/](pages/split-screen/index.html) |
| 8 | Glassmorphism | Frosted card over drifting colour blobs, solid fallback | [screenshot](docs/glassmorphism.webp) | [pages/glassmorphism/](pages/glassmorphism/index.html) |
| 9 | Minimal | Typographic, underline fields, no card | [screenshot](docs/minimal.webp) | [pages/minimal/](pages/minimal/index.html) |
| 10 | SSO and social buttons | Single sign-on, passkey, phone and social buttons with generic icons, plus email | [screenshot](docs/social-buttons.webp) | [pages/social-buttons/](pages/social-buttons/index.html) |
| 11 | Urdu and English (RTL) | Bilingual page, right-to-left layout, translated errors, language switch | [screenshot](docs/bilingual-rtl.webp) | [pages/bilingual-rtl/](pages/bilingual-rtl/index.html) |
| 12 | Dark neon | Dark-only synthwave style with glow and a moving perspective grid | [screenshot](docs/dark-neon.webp) | [pages/dark-neon/](pages/dark-neon/index.html) |

## Features

- **Accessible validation.** Every field has a real `<label>`. Errors appear under the field, are linked with `aria-describedby`, and the field gets `aria-invalid`. On submit, focus moves to the first problem and a short summary is announced through a `role="status"` live region. Forms use `novalidate` so the messages are consistent across browsers.
- **No backend needed.** Forms never submit. After a valid submit they show a clear "Demo only" message. Swap in your own request (see below).
- **Self-contained folders.** Each `pages/<design>/` folder has its own `index.html`, `style.css`, `script.js` plus a copy of the tiny shared kit (`auth-kit.js`, `auth-kit.css`). Copy one folder and it works, even straight from disk.
- **Light and dark.** Follows `prefers-color-scheme`, with a switch that remembers the choice across all pages. The dark neon design is dark-only on purpose and says so.
- **Reduced motion.** All animation stops when the visitor prefers reduced motion.
- **Responsive to 360px** wide screens.
- **No external requests.** No web fonts, no images, no icon fonts, no analytics. All art is CSS and inline SVG. The Urdu page uses Nastaliq fonts that are already installed on the device.
- **Small.** The shared kit is about 7 KB of JavaScript and 3 KB of CSS gzipped, unminified and fully commented.

## Quick start

```bash
git clone https://github.com/asimcreative/login-pages-collection.git
cd login-pages-collection
npm start
```

Open <http://127.0.0.1:8080/>. `npm start` runs a tiny zero-dependency static server (`scripts/serve.mjs`). You can also open any `pages/<design>/index.html` directly in a browser: the pages use classic scripts, so they work from `file://` too.

## Use a design in your project

1. Copy one folder, for example `pages/classic-login/`, into your project.
2. Change the colours with the CSS variables at the top of its `style.css`.
3. Replace the demo `onSuccess` in its `script.js` with a call to your server.
4. Update the links to the other demo pages (forgot password, register) to your own URLs.
5. Remove the demo-only parts: the `<p class="ak-demo-banner">` notice at the top of `<body>` and the `<meta name="robots" content="noindex">` tag.

Every demo page with a password field shows a "Demo page. This form does not send any data." banner and is kept out of search results with `noindex`, so nobody mistakes a demo for a real sign-in page. The demo forms never post anywhere: `AuthKit` cancels the submit and only shows a message. The pages are also not published on GitHub Pages: the site only shows the gallery with a screenshot of each design (see [Publishing](#publishing)).

### Connect it to your backend

`onSuccess(data, form)` receives the field values by `name`. Return a string to show it as the success message, or `false` to handle the UI yourself:

```js
AuthKit.boot({
  form: {
    onSuccess: function (data, form) {
      fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email, password: data.password }),
      }).then(function (response) {
        if (response.ok) window.location.href = '/dashboard';
        else AuthKit.setFieldError(form.elements.password, 'Email or password is incorrect.');
      });
      return false;
    },
  },
});
```

Client-side validation is for convenience only. Always validate again on the server.

## Customisation

Each design sets the kit's CSS variables in its own `style.css`, once for light and once for dark:

| Variable | Used for |
|----------|----------|
| `--ak-font` | Font stack |
| `--ak-bg` | Page background |
| `--ak-surface` | Cards, buttons on cards |
| `--ak-text`, `--ak-muted` | Body and secondary text |
| `--ak-border` | Field and card borders |
| `--ak-field-bg` | Input background |
| `--ak-accent`, `--ak-accent-hover`, `--ak-on-accent` | Primary button and links |
| `--ak-focus` | Focus ring |
| `--ak-danger`, `--ak-success` | Error and success colours |
| `--ak-radius`, `--ak-field-radius` | Card and field corner radius |
| `--ak-shadow` | Card shadow |

```css
:root {
  --ak-accent: #0f766e;
  --ak-accent-hover: #115e59;
  --ak-focus: #0f766e;
  --ak-radius: 8px;
}
```

When you change colours, keep text at WCAG AA contrast (4.5:1 for body text).

### Validation rules from HTML attributes

The kit reads ordinary attributes, so most changes need no JavaScript:

| Attribute | Rule | Default message |
|-----------|------|-----------------|
| `required` | Must not be empty (checkbox: must be ticked) | `Please enter your {label}.` |
| `type="email"` | Email format | `Enter an email address like name@example.com.` |
| `minlength="8"` | Minimum length | `Use at least {min} characters.` |
| `pattern="..."` | Whole value must match | `Please use the format shown.` |
| `data-strength-min="2"` | Password strength from 0 to 4 | `Choose a stronger password...` |
| `data-match="password"` | Must equal the field with that id | `The passwords do not match.` |
| `data-msg-<rule>="..."` | Custom message for one field, e.g. `data-msg-required` | |
| `data-label="work email"` | Word used for `{label}` in messages | label text |
| `data-skip-validation` | Ignore this field (for grouped inputs) | |

Each field needs an error element with the id `<field id>-error`, referenced from `aria-describedby`.

### Shared kit (`AuthKit`)

| Function | Purpose |
|----------|---------|
| `boot(options)` | Theme switch, password toggles and validation for every `form[data-auth-form]` |
| `attachValidation(form, options)` | Validation for one form. Options: `messages`, `onSuccess`, `validate(field)`, `validateForm(form)`, `delay` |
| `initStrengthMeter(input)` | Live password strength meter and checklist |
| `initOtpGroup(container, { onComplete })` | One-digit-per-box code input |
| `startCountdown(button, seconds)` | "Resend in 0:30" timer that never steals focus |
| `setFieldError`, `clearFieldError`, `announce` | Show your own server errors and messages |
| `isEmail`, `passwordStrength`, `validateValue`, `fillDigits`, `backspaceDigits`, `formatCountdown`, `maskEmail` | Pure helpers, unit tested |

The canonical kit lives in `shared/`. After editing it, run `npm run sync` to copy it into every design folder. A test fails if any copy drifts.

### Translations and RTL

See `pages/bilingual-rtl/`. Text nodes carry `data-i18n` keys, the switch sets `lang` and `dir` on `<html>`, and `setMessages()` swaps the validation messages. Layout uses logical properties (`inset-inline-end`, `padding-inline-start`), so the same CSS works both ways. Add `?lang=en` to the URL to open it in English.

### About the provider buttons

The SSO and social design uses generic inline SVG icons on purpose. If you add real providers, use their official button assets and follow their brand guidelines.

## Publishing

GitHub Pages is deployed by `.github/workflows/pages.yml`, which runs `npm run build:pages` (`scripts/build-pages.mjs`). The build copies only the gallery (`index.html`), `assets/` and the screenshots in `docs/` into `_site/`, and fails if any published file contains a password input, a form or a link into `pages/`. The workflow then checks `_site/` for password inputs once more before it deploys. The designs in `pages/` stay in the repository for download.

## Project structure

```
index.html              Gallery of screenshots (GitHub Pages entry point)
assets/                 Gallery styles, theme switch and filter script
docs/                   Screenshot of each design (light theme) and of the gallery
pages/<design>/
  index.html            The page
  style.css             Design-specific styles and colour variables
  script.js             Design-specific behaviour and demo messages
  auth-kit.js           Copy of shared/auth-kit.js
  auth-kit.css          Copy of shared/auth-kit.css
shared/
  auth-kit.js           Validation, toggles, code boxes, countdown, theme
  auth-kit.css          Base form styles driven by CSS variables
scripts/
  serve.mjs             Local preview server
  sync.mjs              Copies the shared kit into every design
  build-pages.mjs       Builds the published site (gallery and screenshots only)
test/
  auth-kit.test.mjs     Unit tests for the validation and code-input logic
  site.test.mjs         Links, external requests, labels, page basics
  sync.test.mjs         Folder contents and kit copies
```

## Tests

```bash
npm install
npm test
```

`npm test` runs [html-validate](https://html-validate.org/) on every page and then the Node test runner. The tests check the validation, password strength and code-box logic, that every internal link and file reference resolves, that nothing loads from another origin, that every form control has a label, that each design folder is complete, and that the published gallery has no forms, password inputs or links into `pages/`. They make no network requests.

## FAQ

### Are these login page templates free?

Yes. All 12 designs are open source under the [MIT licence](LICENSE), so you can use them in personal and commercial projects.

### Do the login forms send any data?

No. `AuthKit` validates the fields, cancels the submit and shows a message. Replace the demo `onSuccess` handler in `script.js` with a request to your own server; see [Connect it to your backend](#connect-it-to-your-backend).

### Can I try the login pages online?

Not on the project site. It shows a screenshot of each design instead of the live page, so a template can't be mistaken for a real sign-in page. [Download the ZIP](https://github.com/asimcreative/login-pages-collection/archive/refs/heads/main.zip) or clone the repository, then run `npm start` or open any `pages/<design>/index.html` in your browser.

### Why do the demo pages say "Demo page. This form does not send any data."?

So nobody mistakes a demo for a real sign-in page. Pages with a password field also carry `noindex`. Remove the banner and the `noindex` tag when you use a design in your own project.

### Do I need a framework or a build step?

No. Each design is one folder of plain HTML, CSS and vanilla JavaScript plus a copy of the tiny shared kit. It works straight from disk, with no CDN and no web fonts.

### Is there an Urdu or right-to-left login page?

Yes. The Urdu and English (RTL) design has a right-to-left layout, translated error messages and a language switch, using Nastaliq fonts already installed on the device.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari (desktop and mobile). The styles use `color-mix()`, logical properties and `backdrop-filter` (with a solid fallback), so browsers from 2023 onwards render everything as designed.

## Credit

Each page has a small "Built by Muhammad Asim Saleem" footer. You are welcome to keep it, and you are free to remove it from your own copies; the MIT license only asks that the license notice stays with the source.

## Contributing

Issues and pull requests are welcome. Please keep new designs self-contained (one folder, `npm run sync` for the kit), accessible (labels, error linking, focus, contrast) and free of external requests, and run `npm test` before opening a pull request.

## License

[MIT](LICENSE) © 2026 Muhammad Asim Saleem.

Built by [Asim Saleem](https://www.asimsaleem.dev).
