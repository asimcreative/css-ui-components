# CSS UI Components: 30 copy-paste UI components in plain HTML and CSS

CSS UI Components is a free, open-source library of thirty copy-paste UI components in plain HTML and modern CSS for developers who want accessible, themable building blocks without a framework: buttons, cards, modals, tabs, toasts, form controls, navigation and more, with light and dark themes and no dependencies. Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

[![License: MIT](https://img.shields.io/badge/license-MIT-4f46e5.svg)](LICENSE)
![Components](https://img.shields.io/badge/components-30-0369a1.svg)
![Dependencies](https://img.shields.io/badge/dependencies-0-15803d.svg)
[![CI](https://github.com/asimcreative/css-ui-components/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/css-ui-components/actions/workflows/ci.yml)

**Live demo:** https://asimcreative.github.io/css-ui-components/

**Get the code:** `git clone https://github.com/asimcreative/css-ui-components.git` or copy single components from the gallery.

![The CSS UI Components gallery: hero with 30 components, zero dependencies and two themes, next to sample stat, toast and button components](docs/screenshot.png)

Every component is a small HTML snippet plus one stylesheet. The gallery shows each one live and has **Copy HTML**, **Copy CSS** and (where needed) **Copy JS** buttons, so you can drop a component into any project: static sites, Laravel Blade, WordPress themes, React or Vue templates.

## Features

- Thirty components in seven categories: actions, feedback, overlays, navigation, data display, forms and layout.
- Copy HTML, Copy CSS and (where needed) Copy JS buttons in the live gallery, with a filter to find components fast.
- One `tokens.css` file of CSS custom properties for colours, radius, shadows and durations, so you can rebrand everything at once.
- Light and dark themes through `light-dark()`, forced per page or per section with `data-theme`.
- Accessible by default: native elements first, visible focus rings, labelled controls and WCAG AA contrast in both themes.
- No framework, no CDN and no runtime dependencies; class names and ids are prefixed with `ui-` to avoid clashes.

## Components

| Category | Component | Script |
| --- | --- | --- |
| Actions | [Buttons](components/button/) (variants, sizes, icon, loading) | CSS only |
| Actions | [Dropdown menu](components/dropdown/) | tiny JS (optional) |
| Actions | [Segmented control](components/segmented-control/) | CSS only |
| Feedback | [Alerts](components/alert/) | tiny JS for dismiss |
| Feedback | [Toasts](components/toast/) | tiny JS |
| Feedback | [Progress bars and rings](components/progress/) | CSS only |
| Feedback | [Spinners](components/spinner/) | CSS only |
| Feedback | [Skeleton loaders](components/skeleton/) | CSS only |
| Overlays | [Tooltip](components/tooltip/) | tiny JS for Escape |
| Overlays | [Modal dialog](components/modal/) (`<dialog>`) | tiny JS |
| Navigation | [Responsive navbar](components/navbar/) | tiny JS |
| Navigation | [Breadcrumb](components/breadcrumb/) | CSS only |
| Navigation | [Pagination](components/pagination/) | CSS only |
| Navigation | [Tabs](components/tabs/) (ARIA pattern) | tiny JS |
| Navigation | [Stepper](components/stepper/) | CSS only |
| Data display | [Cards](components/card/) | CSS only |
| Data display | [Stats cards](components/stats-card/) | CSS only |
| Data display | [Badges](components/badge/) | CSS only |
| Data display | [Avatar group](components/avatar-group/) | CSS only |
| Data display | [Accordion](components/accordion/) (`<details>`) | CSS only |
| Data display | [Timeline](components/timeline/) | CSS only |
| Data display | [Empty state](components/empty-state/) | CSS only |
| Forms | [Text inputs, select, textarea](components/text-input/) | CSS only |
| Forms | [Floating labels](components/floating-label/) | CSS only |
| Forms | [Switch](components/switch/) | CSS only |
| Forms | [Checkboxes](components/checkbox/) | CSS only |
| Forms | [Radio buttons](components/radio/) | CSS only |
| Forms | [Range slider](components/range-slider/) | tiny JS for the filled track |
| Forms | [File upload](components/file-upload/) | tiny JS |
| Layout | [Footer](components/footer/) | CSS only |

## How to use

1. Add the design tokens once, before any component stylesheet:

   ```html
   <link rel="stylesheet" href="tokens.css">
   ```

   (or press **Copy tokens.css** at the top of the gallery).

2. Pick a component in the [gallery](https://asimcreative.github.io/css-ui-components/), press **Copy HTML** and **Copy CSS**, and paste them into your page and stylesheet. Each component lives in `components/<name>/` as `<name>.html`, `<name>.css` and, only when behaviour needs it, `<name>.js`.

3. If the component has a script, include it with `defer`. Scripts find their elements through `data-ui-*` attributes, so there is nothing to initialise:

   ```html
   <script src="components/tabs/tabs.js" defer></script>
   ```

All class names start with `ui-` and all ids with `ui-`, so they will not clash with your own styles. When you use a component more than once on a page, give the copies new ids.

### Theming

Every colour, radius, shadow and duration is a custom property in [`tokens.css`](tokens.css). Change the values to rebrand everything:

```css
:root {
  --ui-accent: light-dark(#0f766e, #5eead4);
  --ui-radius: 6px;
  --ui-font: "Inter", system-ui, sans-serif;
}
```

- The page follows the visitor's system theme through `light-dark()`.
- Force a theme with `<html data-theme="dark">` or `<html data-theme="light">`.
- Scope a theme to one area, for example a dark sidebar: `<aside data-theme="dark">`.

### Accessibility

- Native elements first: `<dialog>`, `<details>`, `<progress>`, real checkboxes, radios and range inputs.
- Visible `:focus-visible` rings on every interactive part, labelled controls, linked hints and errors.
- Colours meet WCAG AA contrast in both themes; state never relies on colour alone.
- Animations respect `prefers-reduced-motion`, and `forced-colors` mode keeps borders visible.
- Tabs, toasts, modal and tooltip follow the matching ARIA patterns (keyboard support and announcements).

## Browser support

The current versions of Chrome, Edge, Firefox and Safari (desktop and mobile). Components use custom properties, grid, container queries, `color-mix()` and `light-dark()`, all supported in these browsers since 2024. `:has()` is used only as an enhancement, with a fallback (for example card focus rings and option cards). Browsers without `light-dark()` fall back to the light theme.

## Local development

```bash
npm install     # installs html-validate (the only dev dependency)
npm start       # serves the repository at http://127.0.0.1:8080/
npm run build   # rebuilds index.html from components/ and gallery/
npm test        # validates the HTML, checks index.html is up to date, runs the tests
```

`index.html` is built by `scripts/build.mjs` from `components.json`, the component folders and `gallery/template.html`. Edit the sources, then run `npm run build`.

The tests check that every component has its HTML and CSS, that nothing loads from another site, that ids are unique and references resolve, that icons and images have text alternatives or are hidden, that buttons, links and form controls have names and labels, that only defined tokens are used, that animations respect reduced motion and that the copy buttons give exactly the source files.

## FAQ

### Are these UI components free to use?

Yes. They are MIT licensed, so you can use them in personal and commercial projects.

### Do I need Tailwind, Bootstrap or any framework?

No. Each component is plain HTML and modern CSS that reads from shared CSS variables in `tokens.css`. A few use a small vanilla JavaScript file only where behaviour needs it.

### Can I use them with Laravel Blade, WordPress, React or Vue?

Yes. The components are plain HTML snippets and stylesheets, so you can paste them into static sites, Blade views, WordPress themes or React and Vue templates. In React, rename `class` to `className` as usual.

### How do I change the colours or use dark mode?

Every colour, radius, shadow and duration is a custom property in [`tokens.css`](tokens.css). The page follows the system theme through `light-dark()`, and `data-theme="dark"` or `data-theme="light"` forces one on the page or any section.

### Are the components accessible?

They use native elements first, visible focus rings, labelled controls and WCAG AA colour contrast in both themes, and animations respect `prefers-reduced-motion`. Tabs, toasts, modal and tooltip follow the matching ARIA patterns.

### Which browsers are supported?

The current versions of Chrome, Edge, Firefox and Safari on desktop and mobile. Browsers without `light-dark()` fall back to the light theme.

## Contributing

Issues and pull requests are welcome.

1. Create `components/<name>/` with `<name>.html` and `<name>.css` (and `<name>.js` only if needed).
2. Prefix classes and ids with `ui-`, read colours and spacing from the tokens, and add a `prefers-reduced-motion` rule for any animation.
3. Add the component to `components.json`, run `npm run build` and `npm test`.
4. Check it in both themes and at a narrow width before opening the pull request.

## License

[MIT](LICENSE) &copy; 2026 Muhammad Asim Saleem.

Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).
