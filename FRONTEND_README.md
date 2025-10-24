SmartDalaliTZ Frontend — Local Dev Notes

Summary
-------
This frontend is a Next.js (app directory) + Vite-compatible sandbox containing the client used by the SmartDalaliTZ project. It was cloned and contains some duplicate/evolutionary files (e.g., `Header.tsx` and `HeaderNext.tsx`, `PropertyCard.tsx` and `PropertyCardNext.tsx`). I cleaned up runtime issues and adjusted API integration to be stable for local development.

What I changed (high level)
--------------------------
- Stabilized property API helper (`src/data/properties.ts`):
  - Use canonical `/api/properties/` endpoint via the axios instance configured in `src/api/axios.ts`.
  - Removed aggressive legacy fallback endpoints and added a small delay between fallback attempts to avoid tight repeated 404s.
- Translations:
  - Added missing translation keys used by the UI: `nav.signup`, `ai.assistant`, `ai.askAboutProperty`, and numbered `ai.suggestedQuestions.0..3` (English + Swahili) in `src/lib/translations.ts`.
  - Kept the flat translation key format used across the project.
- Performance / UX
  - Lazy-loaded heavy interactive components (`AIAssistant`, `PropertyMap`) using Next.js dynamic imports with `ssr: false` and `Suspense` wrappers in key pages.
  - Added `loading="lazy"` to major property images to reduce initial bandwidth.
- Minor fixes
  - Removed a duplicate include/namespace issue in backend URLs earlier during integration work (kept here for context).

Why these changes
-----------------
- The frontend previously tried multiple endpoints including `/property/api/properties` and `/properties` in a tight loop, leading to repeated 404s on the backend. The canonical backend endpoints are exposed under `/api/` (e.g., `/api/properties/`).
- Lazy-loading heavy components reduces the initial JS bundle and speeds up first paint.
- Adding missing translations prevents raw translation keys from showing in the UI.

Running locally (recommended)
-----------------------------
1. Backend (Django)
   - Ensure the Django server is running (default: http://localhost:8000):

```bash
python3 manage.py runserver
```

2. Frontend
   - From the `frontend/` folder:

```bash
cd frontend
npm ci
npm run dev
```

   - Open http://localhost:3000 (or the port shown by the dev server).

What to check when things look wrong
-----------------------------------
- Network requests: open browser DevTools → Network. Confirm API calls go to `/api/properties/` and `/api/me/` (if authenticated).
- Translation keys: if you still see keys like `nav.signup` in the UI, try a hard reload (Ctrl+Shift+R) and ensure the dev server rebuilt without caching issues.
- Recommendation engine: the recommendations are computed client-side from the properties returned by `/api/properties/`. If recommendations are empty, inspect the shape of the returned property objects to ensure they include `price`, `area`, and `type` fields.

Localization (Tanzania-specific notes)
-------------------------------------
- The project uses English and Swahili translations. I added Swahili entries for newly added AI assistant and navigation labels.
- Currency and formats: the UI displays TZS (TSh / TZS). Ensure backend prices are returned as strings that include numeric digits so the frontend can parse them.

Cleanup suggestions (future work)
---------------------------------
- Remove truly unused duplicate components once you confirm the `*Next` variants are the canonical ones used by the app.
- Add unit tests / integration tests for `fetchProperties()` and the recommendation engine to catch regressions.
- Consider server-side rendering for the property list pages if SEO/initial indexing is important (right now, the map and AI assistant are client-only).

If you want, I can now:
- Run a smoke test against the running dev server and paste the first `/api/properties/` response body here for inspection.
- Perform a small cleanup pass to remove unused duplicate files (I'll be conservative and only remove files not imported anywhere).

