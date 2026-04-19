# SwiftKeys — Tech Stack Recommendation
### 2026 Edition · Based on PRD v1.0

> **Context:** SwiftKeys is a browser-based, client-heavy SPA with no backend in v1.0, a passage library bundled as JSON, all state in localStorage, and a roadmap that explicitly plans for leaderboards, cloud-synced history, and a premium tier in future versions. Every recommendation below is shaped by those constraints — not by what's popular in 2026, but by what fits *this product's* actual shape.

---

## Stack at a Glance

| Layer | Choice | Version |
|---|---|---|
| **Frontend Framework** | React | 19+ |
| **Build Tooling** | Vite | 6.x |
| **Styling** | Tailwind CSS v4 + CSS custom properties | 4.x |
| **State Management** | Zustand | 5.x |
| **Language** | TypeScript | 5.x |
| **Fonts** | Google Fonts (Bebas Neue, DM Mono, Inter) | via `<link>` |
| **Auth** (v1.1+) | Clerk | latest |
| **Database** (v1.1+) | Supabase (Postgres) | latest |
| **Backend API** (v1.1+) | Hono on Cloudflare Workers | latest |
| **Deployment** | Cloudflare Pages | — |
| **CI/CD** | GitHub Actions | — |
| **Error Monitoring** | Sentry (browser SDK) | latest |
| **Analytics** (v1.1+) | Plausible | — |

---

## 01 · Frontend Framework — React 19

**Choice:** React 19 (stable as of late 2024, widely adopted by 2026)

**Why React over alternatives:**

The PRD specifies React 18+ explicitly (Section 7.1), but more importantly, React 19's improvements are directly relevant to SwiftKeys:

- **React Compiler** — auto-memoisation eliminates the need for manual `useMemo`/`useCallback` on the character-state engine, which re-renders on every single keystroke. This directly attacks the PRD's `< 50 ms input latency` requirement.
- **Server Components** — not needed in v1.0 (no backend), but unlocks a clean upgrade path when the leaderboard and user history features land in v1.1+.
- **`use()` hook and async transitions** — useful for lazy-loading passage tiers without a custom suspense wrapper.

**Why not Vue 3 or Svelte?**

Vue 3 and SvelteKit are both excellent in 2026 but the PRD explicitly names React, and the typing session engine (per-character span rendering, keystroke event handling, debounced recalculation) involves patterns the React ecosystem handles with well-understood patterns. Svelte's fine-grained reactivity is arguably a better fit for per-character DOM updates, but the ecosystem maturity and team familiarity differential is the deciding factor at this product stage.

**Companion tooling:**

```
react@19
react-dom@19
@vitejs/plugin-react  (uses Babel transform; swap to SWC for faster CI)
```

---

## 02 · Build Tooling — Vite 6

**Choice:** Vite 6 with SWC plugin

**Why:**

The PRD mandates a `< 200 KB gzipped` bundle and `< 1.5s FCP on 4G`. Vite is the correct answer in 2026 for this:

- **Native ESM dev server** — no bundling during development means instant HMR. Keystroke latency during local development is identical to production, making it easier to hit the 50 ms target while building.
- **Rollup-based production build** — produces highly optimised, tree-shaken output. The passage JSON (split by tier per PRD Section 7.4) can be lazy-loaded as dynamic imports trivially with Vite.
- **SWC over Babel** — `@vitejs/plugin-react-swc` drops the TypeScript transform time by ~10x in CI. Meaningless in dev, significant in GitHub Actions.

**Bundle strategy aligned to PRD:**

```
Tier 1 passages  → passages-tier-1.json  (lazy, loaded on first session)
Tier 2–6 passages → passages-tier-N.json  (lazy, loaded on tier advancement)
Core bundle      → target < 120 KB gzipped
Fonts            → preloaded via <link rel="preload">
```

This keeps the initial load within the 200 KB budget while deferring passage data until it's actually needed.

**Why not Turbopack / Next.js?**

Next.js is overkill for SwiftKeys v1.0. The PRD is explicit: single-page application, no server-side rendering needed, no backend. Adopting Next.js would pull in a server runtime, file-system routing conventions, and deployment assumptions that don't match a pure client SPA. It adds complexity with no benefit until v1.1+ when the leaderboard API lands.

---

## 03 · Language — TypeScript 5.x

**Choice:** TypeScript, strict mode, no exceptions.

**Why this matters for SwiftKeys specifically:**

The typing engine is the most bug-sensitive part of the codebase. Per-character state (pending / correct / error / corrected), the WPM calculation formula (PRD Section 5.3), and the tier progression logic (PRD Section 5.4) are all pure functions that benefit enormously from typed inputs.

```typescript
// Example: the character state type is explicit, not a string union accident
type CharState = 'pending' | 'correct' | 'error' | 'corrected';

interface CharModel {
  char: string;
  state: CharState;
  typedChar?: string;
}

// The WPM calculation is typed — no silent NaN from division-by-zero
function calcWPM(correctChars: number, elapsedMs: number): number {
  if (elapsedMs < 100) return 0; // guard
  return Math.round((correctChars / 5) / (elapsedMs / 60_000));
}
```

TypeScript's `strict` mode catches the `localStorage` null-check issues the PRD flags as a risk (Section 10.1 — private browsing fallback). It also makes the tier progression state machine auditable.

---

## 04 · Styling — Tailwind CSS v4 + CSS Custom Properties

**Choice:** Tailwind CSS v4 with a CSS custom properties layer for the SwiftKeys design tokens.

**Why Tailwind v4 over v3:**

Tailwind v4 (released 2024) uses a native CSS engine instead of PostCSS. This matters for SwiftKeys because:

- **Zero-config JIT** — utility classes are generated on demand from a single CSS file, no `purge` configuration needed. The bundle contains only the classes actually used.
- **CSS-native `@theme`** — design tokens are defined directly in CSS variables, which aligns perfectly with the SwiftKeys design doc's `--swift-red`, `--obsidian`, `--ember` token system.
- **No PostCSS dependency** — one fewer build step, faster Vite HMR.

**Token strategy:**

```css
/* tokens.css — single source of truth, imported into tailwind config */
@theme {
  --color-obsidian: #0A0A0A;
  --color-swift-red: #D4380D;
  --color-ember: #FF6B35;
  --color-correct: #1D6A36;
  --color-error: #C0392B;
  --color-parchment: #F0EDE8;

  --font-display: 'Bebas Neue', sans-serif;
  --font-mono: 'DM Mono', monospace;
  --font-ui: 'Inter', sans-serif;
}
```

This means the design doc tokens and the code tokens are literally the same file.

**Character state styling** — the per-character spans are the most performance-critical DOM elements. Use CSS classes, not inline styles, to avoid style recalculation on every keystroke:

```css
.char-correct  { color: var(--color-correct); }
.char-error    { color: #fff; background: var(--color-error); }
.char-pending  { color: var(--color-parchment-3); }
.char-cursor   { border-left: 2px solid var(--color-swift-red); }
```

---

## 05 · State Management — Zustand 5

**Choice:** Zustand 5 (not Redux, not React Context alone)

**Why — and why the PRD's own suggestion needs a small upgrade:**

The PRD suggests "React Context or Zustand" (Section 7.1). For SwiftKeys, Zustand is the clear pick, not Context. Here's why:

The typing session involves state that changes on **every keystroke** — character states, WPM, accuracy, error count, elapsed time. React Context re-renders every consumer on every state change. With 200+ character spans subscribed to the same context, this creates a re-render cascade on every keystroke that will blow past the 50 ms latency target on mid-range devices.

Zustand uses granular subscriptions — a component only re-renders when the slice of state it reads actually changes.

```typescript
// Each character span subscribes only to its own state — not the whole engine
const charState = useGameStore(s => s.chars[index].state);
```

This is exactly the pattern needed to hit `< 50 ms` at P95.

**Store structure:**

```typescript
interface GameStore {
  // Session state
  phase: 'idle' | 'active' | 'finished';
  chars: CharModel[];
  cursor: number;
  elapsedMs: number;

  // Live metrics
  wpm: number;
  accuracy: number;
  errorCount: number;

  // Persistence (synced to localStorage)
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  sessionHistory: SessionResult[];
  theme: 'light' | 'dark';

  // Actions
  handleKeydown: (key: string) => void;
  startSession: () => void;
  endSession: () => void;
  resetHistory: () => void;
}
```

Zustand's `persist` middleware handles the `localStorage` sync (PRD Section 7.2) with built-in schema versioning — directly solving the PRD's concern about data migrations.

---

## 06 · Auth — Clerk (v1.1+)

**Choice:** Clerk

**Why this is deferred — and why Clerk when it lands:**

The PRD explicitly excludes user accounts from v1.0 scope (Section 2.3). This is the right call. However, the PRD's business goals include leaderboards and personalised training plans (Section 2.2), which require identity. The stack needs to be ready for that without a rearchitecture.

**Why Clerk over Supabase Auth, Auth.js, or Firebase Auth:**

- **Pre-built UI components** — Clerk's `<SignIn />` and `<UserButton />` components are styled via CSS variables, which maps cleanly to the SwiftKeys design token system. Getting a polished auth flow in one afternoon is realistic.
- **React SDK is first-class** — `useUser()`, `useAuth()` hooks integrate with Zustand stores without ceremony.
- **Organisations / Teams** — the PRD mentions a premium tier and team features. Clerk's Organisations feature handles this without custom role management code.
- **No self-hosted infrastructure** — Clerk is a managed service. At SwiftKeys's scale, operating your own auth server has no upside.
- **Free tier is generous** — 10,000 monthly active users free. SwiftKeys won't hit a billing cliff before it has revenue.

**Why not Supabase Auth?**

Supabase Auth is solid but tightly coupled to the Supabase ecosystem. If the database choice ever changes, Supabase Auth becomes a liability. Clerk is database-agnostic.

---

## 07 · Database — Supabase / Postgres (v1.1+)

**Choice:** Supabase (managed Postgres)

**Why this is deferred — and why Supabase when it lands:**

v1.0 needs no database. localStorage is the right call for the initial scope. But when leaderboards, cloud history, and premium tiers land, the database needs to handle:

- Per-user session results (WPM, accuracy, tier, timestamp)
- Leaderboard aggregation queries
- Passage library management (moving out of the static JSON bundle)
- Premium subscription state

**Why Supabase over Firebase, PlanetScale, or Neon:**

- **Postgres** — relational data with proper joins is the right model for session history and leaderboard queries. NoSQL (Firebase) would require denormalised duplicates to serve leaderboards efficiently.
- **Row Level Security (RLS)** — users should only read their own session history. Supabase's RLS policies enforce this at the database layer, not the application layer. One fewer security surface.
- **Realtime** — when multiplayer / race modes land (PRD Section 2.3, deferred), Supabase Realtime handles live leaderboard updates via websocket subscriptions without a separate infrastructure layer.
- **Edge Functions** — Supabase Edge Functions run on Deno Deploy, which can handle the adaptive difficulty recalculation on the server side when the logic becomes too sensitive to run purely client-side.
- **Supabase Storage** — if the passage library outgrows a JSON bundle (the PRD flags this as a risk in Section 10.2), passages can move to Supabase Storage with signed URLs.

**Schema sketch for v1.1:**

```sql
-- Users managed by Clerk; user_id is Clerk's user ID
create table sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     text not null,           -- Clerk user ID
  wpm         smallint not null,
  accuracy    numeric(5,2) not null,
  tier        smallint not null check (tier between 1 and 6),
  error_count smallint not null,
  duration_s  smallint not null default 60,
  completed_at timestamptz not null default now()
);

-- RLS: users only see their own rows
alter table sessions enable row level security;
create policy "own sessions" on sessions
  for all using (user_id = auth.uid());

-- Leaderboard view (weekly, top 100)
create view leaderboard_weekly as
  select user_id, max(wpm) as best_wpm, avg(accuracy) as avg_accuracy
  from sessions
  where completed_at > now() - interval '7 days'
  group by user_id
  order by best_wpm desc
  limit 100;
```

---

## 08 · Backend API — Hono on Cloudflare Workers (v1.1+)

**Choice:** Hono framework, deployed to Cloudflare Workers

**Why this is deferred:**

v1.0 has no backend. All logic is client-side. This is architecturally correct — introducing a server adds latency, cost, and operational overhead for a product that runs entirely in the browser.

**Why Hono + Cloudflare Workers when it lands:**

- **Edge-native** — Cloudflare Workers run in 300+ locations worldwide. For a typing tool where latency is the product, having the API respond in 20–30 ms globally (vs. 100–200 ms from a single-region server) is a meaningful advantage.
- **Hono is purpose-built for Workers** — it's a lightweight, TypeScript-first web framework with middleware, typed routing, and Zod validation. The API surface SwiftKeys needs (session save, leaderboard fetch, tier sync) is small and fits Hono perfectly.
- **Zero cold starts** — Cloudflare Workers use V8 isolates, not containers. There is no cold start penalty, which matters for a tool where users start sessions immediately.
- **Unified platform with Pages** — the frontend deploys to Cloudflare Pages (see Deployment section). Workers and Pages share the same platform, routing, and KV/D1 bindings. No CORS configuration between environments.

**Why not Express/Fastify on a VPS or Fly.io?**

A persistent Node.js server has operational overhead (uptime monitoring, auto-scaling, health checks) that a solo team or small team building SwiftKeys v1.1 should not be managing. Workers are pay-per-request with no idle cost. At SwiftKeys's early scale, the monthly bill on Workers will be effectively zero.

**Why not Next.js API routes?**

Introducing Next.js just for API routes would mean migrating the entire frontend build system. Hono on Workers is cleanly separated and independently deployable.

---

## 09 · Deployment — Cloudflare Pages

**Choice:** Cloudflare Pages for frontend, Cloudflare Workers for API (v1.1+)

**Why Cloudflare Pages over Vercel, Netlify, or GitHub Pages:**

The PRD's performance targets are exacting: `< 1.5s FCP on 4G`, `< 2.5s TTI`. Delivery infrastructure determines these numbers as much as the code does.

- **Global CDN with ~300 PoPs** — static assets (JS bundle, passage JSON, fonts) are served from the closest possible edge. Vercel's free tier is limited to ~30 regions; Cloudflare's edge is universally distributed.
- **No bandwidth costs on Pages** — Vercel's free tier caps bandwidth and charges for overages. Cloudflare Pages has unlimited bandwidth on all tiers. For a typing tool that could go viral (share your score — PRD US-15), an unexpected traffic spike should not create a surprise bill.
- **Integrated with Workers** — the leaderboard API (Workers) and the SPA (Pages) share the same domain, platform, and security model. No CORS headers needed between them.
- **Automatic HTTPS, HTTP/2, and Brotli compression** — out of the box, no configuration. Brotli compression on the JS bundle is meaningful for the `< 200 KB` target.
- **Preview deployments on every PR** — every pull request gets a unique preview URL, which is essential for QA during the M4 polish sprint (PRD Section 9).

**Deployment flow:**

```
git push → GitHub Actions → Vite build → wrangler pages deploy
```

Build time for SwiftKeys's bundle should be under 15 seconds with SWC.

---

## 10 · CI/CD — GitHub Actions

**Choice:** GitHub Actions

No elaborate justification needed here — it's the standard in 2026, it's free for public repos, and `wrangler` (Cloudflare's CLI) has official GitHub Actions support. The pipeline is straightforward:

```yaml
# .github/workflows/deploy.yml (sketch)
on:
  push:
    branches: [main]
  pull_request:

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '22' }
      - run: npm ci
      - run: npm run typecheck        # tsc --noEmit
      - run: npm run lint             # eslint
      - run: npm run test             # vitest
      - run: npm run build            # vite build
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CF_API_TOKEN }}
          command: pages deploy dist --project-name=swiftkeys
```

**Testing stack:** Vitest (unit, collocated with source) + Playwright (E2E, run against preview deployment). The WPM calculation and tier progression logic — the most bug-sensitive parts of the PRD — should have 100% unit test coverage. These are pure functions; testing them is trivial.

---

## 11 · Error Monitoring — Sentry

**Choice:** Sentry (browser SDK, errors only — no performance monitoring to avoid bundle bloat)

**Why:**

The PRD targets `< 0.5% session error rate` (Section 8.2). You cannot hit a target you are not measuring. Sentry catches unhandled JS exceptions, reports them with full stack traces, and groups by fingerprint so you see "37 users hit this error" rather than 37 individual tickets.

**Configuration for SwiftKeys:**

```typescript
// Import only what's needed — tree-shaken
import * as Sentry from '@sentry/browser';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  // Disable performance tracing — keeps the SDK footprint small
  tracesSampleRate: 0,
  // Only errors, not transactions
  integrations: [],
  // Ignore common browser extension noise
  ignoreErrors: ['ResizeObserver loop limit exceeded'],
});
```

The PRD explicitly bans external analytics libraries in v1.0 (Section 7.1). Sentry is error monitoring, not analytics — this is a meaningful distinction. A typing tool with a bug in the character-state engine or the localStorage migration logic must catch that in production.

---

## 12 · Analytics — Plausible (v1.1+)

**Choice:** Plausible (self-hostable, cookieless)

**Why deferred:**

v1.0 has no tracking. The PRD is explicit. Correct.

**Why Plausible when it lands:**

The PRD's success metrics (Section 8.1) — session completion rate, D7 return rate, sessions per week — need measurement infrastructure. Plausible provides:

- **Cookieless by default** — no cookie consent banner needed. This matters for a clean, distraction-free typing experience.
- **GDPR-compliant out of the box** — no legal overhead for a student-facing product.
- **Lightweight script (~1 KB)** — the PRD's `< 200 KB` bundle target is respected.
- **Goal tracking** — "session started", "level up achieved", "results shared" can be tracked as custom events without a full analytics SDK.

**Why not Google Analytics 4:**

GA4's cookie requirements, consent management overhead, and 45 KB script weight are all wrong for SwiftKeys. Plausible answers the specific questions in the PRD's success metrics without those costs.

---

## 13 · v1.0 vs. v1.1+ Summary

The PRD's architecture is correctly scoped. Here is how the stack evolves:

| Concern | v1.0 (Launch) | v1.1+ (Leaderboards & Accounts) |
|---|---|---|
| Data persistence | `localStorage` (Zustand persist) | Supabase Postgres |
| Auth | None | Clerk |
| API | None | Hono on Cloudflare Workers |
| Analytics | None | Plausible |
| Passage delivery | Bundled JSON (lazy by tier) | Supabase Storage |
| Error monitoring | Sentry (add at launch) | Sentry (same) |
| Frontend | React 19 + Vite + Zustand | Same |
| Deployment | Cloudflare Pages | Same + Workers |

The v1.0 stack is a pure static deployment — no servers, no databases, no auth. This is the correct starting shape. Every addition in v1.1+ slots into the existing platform (Cloudflare) and existing language (TypeScript) without a rewrite.

---

## 14 · What Was Deliberately Left Out

| Tool | Why excluded |
|---|---|
| **Next.js** | No SSR/SSG use case in v1.0; adds build complexity with no benefit |
| **Redux Toolkit** | PRD correctly flags this as overkill; Zustand is sufficient |
| **GraphQL** | The API surface is too small to justify a schema layer |
| **Firebase / Firestore** | Vendor lock-in; worse query model for leaderboards than Postgres |
| **Prisma** | Unnecessary ORM for Cloudflare Workers; Supabase's JS client is sufficient |
| **Jest** | Vitest is faster, native to Vite, identical API — no reason to use Jest in 2026 |
| **Webpack** | Superseded by Vite; slower, more configuration, no meaningful advantage |
| **Docker (local dev)** | v1.0 has no backend to containerise; adds friction with no benefit |

---

## 15 · Dependency List (v1.0)

```json
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zustand": "^5.0.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "vite": "^6.0.0",
    "@vitejs/plugin-react-swc": "^3.7.0",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/vite": "^4.0.0",
    "vitest": "^2.0.0",
    "@playwright/test": "^1.48.0",
    "eslint": "^9.0.0",
    "@typescript-eslint/eslint-plugin": "^8.0.0",
    "wrangler": "^3.0.0"
  }
}
```

Total production dependencies at v1.0: **3 packages** (React, ReactDOM, Zustand). Everything else is build tooling. This is intentional — the PRD's bundle size target and no-tracking requirement leave no room for dependency bloat.

---

*SwiftKeys Tech Stack · 2026 Edition · Prepared for Antigravity*
