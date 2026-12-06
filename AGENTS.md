# Instructions for AI coding agents

## Scope
Personal website of Madina Shpanova (KBTU, Information Systems). Static site only: HTML, CSS, vanilla JS. No frameworks, no build tools, no backend — it must run on InfinityFree free hosting.

## Conventions
- All visible text goes into `assets/js/i18n.js` under the same key in `kk`, `ru` and `en`. Never hard-code text in HTML; use `data-i18n="key"` or `data-i18n-attr="attr:key"`.
- Every new page needs `<body data-page="id">` and `meta.<id>.title` / `meta.<id>.desc` keys.
- Semantic HTML, every image has a translated alt text, colours keep WCAG AA contrast.
- Never publish: phone number, home address, GPA/grades, ID numbers, document scans.
- Photos: strip EXIF, blur ID badges and car plates, crop out other people's private items; get permission from people shown.
- Do not invent facts, achievements or links. Ask the owner.

## Commands
- Local preview: `python3 -m http.server 8000`
- Translation check: every key in `I18N.en` must exist in `kk` and `ru`.

## Acceptance criteria (summary)
- Language switch available on every page; choice persists across pages.
- Works at 360 px and 1280 px widths without horizontal scroll.
- Contact form shows translated validation errors and sends nothing to a server.
- Site opens via HTTPS; no broken links or missing images.
