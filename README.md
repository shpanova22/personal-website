# Madina Shpanova — personal website (TSIS #01, Software Engineering)

Static three-language (Kazakh / Russian / English) personal website. Pure HTML + CSS + vanilla JS, no build step.

## Structure
```
index.html        Home: intro, now, plans
education.html    KBTU, high school, learning portfolio, experience, TCO + NCOC photo carousels
projects.html     NoRetake KBTU, University Management System
life.html         Hobbies as swipeable photo panels, extracurricular, achievements
contact.html      Email, contact form (mailto) + privacy statement
404.html          Custom error page
.htaccess         HTTPS redirect, 404, UTF-8
assets/css/style.css
assets/js/i18n.js  All translations (kk, ru, en) — the only place to edit text
assets/js/app.js   Header/footer, language switch, menu, form validation, image fallback
assets/img/        tco-*, ncoc-* (internships), chess-*, draw-*, nature-*, travel-* (hobbies)
docs/              Mermaid sources: sitemap, use case, sequence (language switch), component diagram
```

## Run locally
`python3 -m http.server 8000` → open http://localhost:8000

## Deploy (InfinityFree)
Upload all files into `htdocs/` via File Manager or FTP, then open the HTTPS subdomain.

## Language switching
Language is chosen from `?lang=` → `localStorage` → browser language → English. `<html lang>`, page title and meta description update with it.

## License
Code: MIT (see LICENSE). Photos and drawings: © Madina Shpanova, all rights reserved; drawings of fictional characters are non-commercial fan art. Fonts: Inter, Unbounded, Playfair Display, IBM Plex Mono (SIL Open Font License, via Google Fonts).

## Features
- Kazakh / Russian / English on every page, choice kept in the URL and localStorage
- Dark / light theme, reduced-motion support, keyboard navigation, skip link
- Swipeable photo carousels (touch, mouse drag, arrow keys) with a full-screen lightbox
- No backend, no cookies, no analytics, no dependencies
