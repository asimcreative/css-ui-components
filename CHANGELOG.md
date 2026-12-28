# Changelog

All notable changes to this project are documented here.

## Unreleased

### Security

- The local preview server (`npm start`, `scripts/serve.mjs`) served hidden files such as `/.git/config` and `/.git/HEAD`, also when the dot was hidden behind an encoded backslash (`/%5C.git%5Cconfig`). Any path with a segment that starts with a dot now gets 404. The server already listened on 127.0.0.1 only, so this was reachable from the same machine, not the network.

### Fixed

- File upload: a file just under 1 MB, such as 1,048,575 bytes, was listed as `1024 KB`. It is now `1.0 MB`.
- Range slider: when `min` and `max` are equal the filled track got the invalid value `NaN%`. It is now `0%`.

## 1.0.1 - 2026-12-21

- Toast: a toast that timed out disappeared at once instead of sliding out, because the end of its timer bar was taken for the end of the leaving animation.
- Modal: selecting text in a field and releasing the mouse outside the box closed the dialog and hid what was typed. The dialog now closes only when the press also starts on the backdrop.
- File upload: files dropped on the zone skipped the input's `accept` and `multiple` rules, which only the file picker applies. A dropped file of another type is now listed as "File type not allowed", and an input without `multiple` keeps only the first dropped file.

## 1.0.0 - 2026-12-16

First release.

- 30 components: buttons, dropdown menu, segmented control, alerts, toasts, progress bars and rings, spinners, skeleton loaders, tooltip, modal dialog, responsive navbar, breadcrumb, pagination, tabs, stepper, cards, stats cards, badges, avatar group, accordion, timeline, empty state, text inputs, floating labels, switch, checkboxes, radio buttons, range slider, file upload and footer.
- Design tokens in `tokens.css` with light and dark themes through `light-dark()`, `data-theme` overrides and reduced-motion durations.
- Gallery page with live previews, resizable previews for responsive components, a filter, a theme toggle and Copy HTML, Copy CSS and Copy JS buttons.
- Build script that assembles the gallery from the component sources.
- Tests for markup, accessibility, tokens, external requests and the gallery, plus HTML validation.
