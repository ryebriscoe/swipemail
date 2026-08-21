# SwipeMail Web — Build Log

## Stack
- Frontend: React + Vite
- Animations: Framer Motion
- Data: Fake emails (Gmail API connected later)
- Deploy target: Vercel (frontend) + Render (Flask backend)

---

## Log

### 2026-03-27 — Session 1: Project scaffold + core UI

**Done:**
- [x] Scaffolded Vite + React project at `Desktop/swipemail-web`
- [x] Installed `framer-motion`
- [x] `src/data/fakeEmails.js` — 8 fake emails across 7 categories (SOCIAL, DEV, FINANCE, SHOPPING, SECURITY, ENTERTAINMENT, OTHER)
- [x] `src/index.css` — design tokens (cream/coral/amber/sage palette), global reset
- [x] `src/components/Background.jsx` — animated 3D blobs + mesh gradient + subtle grid
- [x] `src/components/EmailCard.jsx` — draggable card with swipe hints (DELETE/KEEP/REPLY overlays), category badge, avatar, glassmorphism
- [x] `src/components/ActionButtons.jsx` — 4 pastel tap buttons (Delete/Reply/Star/Keep)
- [x] `src/components/XPBar.jsx` — level system (Rookie → Inbox God ★), animated progress fill
- [x] `src/components/SwipeScreen.jsx` — main screen, email queue, filter chips, XP state, toast notifications, All Done screen
- [x] `src/App.jsx` — root, wires Background + SwipeScreen

**Next up:**
- [ ] Expand email overlay (slide-up sheet for full body)
- [ ] Reply overlay (quick chips + textarea)
- [ ] Undo toast (tap to undo last action)
- [ ] PWA config (manifest.json + service worker)
- [ ] Gmail API integration (Flask backend)
