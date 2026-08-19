# PWA — Student Frontend

## Structure
- `src/components/` — Reusable UI
- `src/pages/` — Routes
- `src/stores/` — State
- `src/utils/` — Helpers
- `src/styles/` — Themes, global
- `src/services/` — API clients
- `src/hooks/` — Custom hooks
- `public/` — Static assets
- `tests/` — Unit + integration

## Routes
```
/           → Landing
/courses    → Catalog
/course/:id → Detail
/learn/:id  → Lesson viewer
/profile    → Dashboard
/quiz/:id   → Quiz
/certificates → Gallery
```

## Budget
FCP <1.5s | TTI <3s | LH >90 | Bundle <200KB init

## Graphify
```bash
graphify ~/Desktop/Schoolia/platform/pwa -o ~/Desktop/Schoolia/platform/pwa/graphify-out/
```
