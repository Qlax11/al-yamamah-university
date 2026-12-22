# Al Yamamah University — Student Website Project

A responsive, bilingual (English / العربية) one-page website about Al Yamamah University in Riyadh, Saudi Arabia, with a built-in student portal.

> **Disclaimer:** This is an unofficial student project and is not affiliated with or endorsed by Al Yamamah University. For official information, visit [yu.edu.sa](https://yu.edu.sa).

## Features
- Sections: hero, quick facts, about, colleges, admissions steps, student portal, campus life, contact
- English ⇄ Arabic toggle with full right-to-left layout (choice saved in the browser)
- Mobile-friendly navigation
- Plain HTML, CSS and JavaScript — no build step

### Student portal
- **Class calendar** — weekly Sunday–Thursday timetable (08:00–20:00). Add, edit, recolor or delete classes; today's column and classes are highlighted.
- **Absences** — per-course counter with dated entries, a progress bar and warnings as you approach the limit (default 25% of a 15-week semester, editable per course).
- **Contact professor** — professor cards with email and office hours, plus ready-made message templates (absence excuse, meeting request, question, deadline extension) that open in your email app or copy to the clipboard.

All portal data is stored in `localStorage` on your own device; nothing is sent to a server. The sample professors and emails are placeholders (`@example.com`) — replace them with your real classes.

### Design & motion
Apple-inspired design: system font stack, big tight headlines, glass navigation bar, bento fact tiles, a swipeable college carousel and a segmented control for the portal tabs.

Motion follows one "premium" identity — a single decelerating easing curve, three durations (180 ms / 450 ms / 900 ms) and staggered entrances kept under half a second:
- Hero: words blur-rise in one by one over a drifting aurora background; on scroll the content recedes and the aurora parallaxes.
- Scroll reveals for every section, count-up numbers, and an About statement that lights up word-by-word as you scroll.
- Admissions timeline draws itself and fills each step in turn.
- Portal: sliding tab indicator, calendar blocks that cascade in, a live red "now" line, sheet-style add/edit dialog, absence counters that pop and bars that slide.
- Campus-life tiles drift at different speeds (parallax); cards follow the pointer with a soft spotlight.
- `prefers-reduced-motion` is fully respected: everything appears instantly and nothing moves on scroll.

## Run it
Open `index.html` in a browser, or visit the GitHub Pages site: https://qlax11.github.io/al-yamamah-university/

## Files
| File | Purpose |
|------|---------|
| `index.html` | Page structure and English content |
| `styles.css` | Styling and responsive layout |
| `script.js` | Language toggle, mobile menu, demo contact form |
| `portal.js` | Student portal: calendar, absences, contact professor |
| `motion.js` | Scroll reveals, parallax, counters, carousel, tab indicator, dialog motion |
