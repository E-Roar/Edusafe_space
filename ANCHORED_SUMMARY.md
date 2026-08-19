## Goal
Fix TS errors (Phase 1), harden security (Phase 2), clean dead code (Phase 3), adopt SvelteKit patterns (Phase 4) across SvelteKit + Convex PWA.

## Progress
### Done
- **Phase 1 complete** — `svelte-check` = 0 errors (was 37)
- Fixed OpenRouter key security: removed `apiKey` from Convex action args, rewrote client `openrouter.ts` to always proxy through `/api/chat`, set `OPENROUTER_API_KEY` as Convex env var
- Fixed `convex/auth.ts` circular type reference: import function refs directly instead of through `_generated/api` (breaks `typeof auth` ↔ `api.d.ts` cycle)
- Fixed `convex/generateCourse.ts` & `convex/actions/openmaic.ts`: same direct-import pattern
- Fixed all 22 component-level TS errors: `SubmitEvent`/`MouseEvent` type annotations on `$props()`, `onMount` restructured for sync signature, `ForceGraph()` type cast, `chatStream` arg count, `crossorigin="anonymous"`, `NodeCard` scale import, `post.tags` null guard, admin field name fixes (`org.industry`→`org.type`, removed `required_badges`/`b.icon`)
- Verified `generateCourse:generateOutline` works end-to-end
- Verified `actions/openmaic:generateClassroom` works end-to-end
- Deployed all Convex changes to production

### Remaining (25 warnings, 0 errors)
- 25 a11y warnings (`A form label must be associated with a control`) in LessonForm, admin events pages, profile page

### Blocked
- Certification query errors (`certifications:getUserBadges` not found) on live site — likely stale Vercel build

## Next Steps
1. Phase 2 — Add DOMPurify XSS sanitization, harden `/api/chat` input validation, add auth guards to Convex mutations
2. Phase 3 — Delete empty directories, consolidate Convex imports, clean up barrel exports
3. Phase 4 — Add error boundary, hooks.server.ts, fix enrollment course name display, replace `any` with `Doc<>` types
4. Trigger Vercel redeploy to pick up upstream Convex API changes

## Key Context
- Working dir: `/home/glitcher/Desktop/Schoolia/platform/pwa`
- Convex deploy: `prod:tidy-sandpiper-743`
- Vercel env: `PUBLIC_CONX_URL=https://tidy-sandpiper-743.eu-west-1.convex.cloud`
- `OPENSSL_CONF=` prefix required for `npx`/`vite` commands
- Auth: localStorage SHA-256 + Convex actions (no Convex Auth integration); admin guard is client-side only
- Mixed Svelte 4/5 patterns in KG components
