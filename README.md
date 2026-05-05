# hook-starter-claudecode

<!-- HOOK-STARTER-CC-v1.0.0 -->

Pre-converted Hook product starter for Claude Code. Clone or use as a GitHub template; `CLAUDE.md` auto-loads the rules engine, `AGENTS.md` is the cross-tool agent contract.

> **Sibling repo:** [`hook-apps/hook-starter-lovable`](https://github.com/hook-apps/hook-starter-lovable) — same job for Lovable's GitHub integration. The two starters cover Hook's two prototyping paths.

## What this is

A standalone, zero-config Hook product scaffold:

- ✅ Vite + React + Tailwind, lib-mode build emitting a single `app.js` bundle
- ✅ `@hook-sdk/sdk@^0.18` + `@hook-sdk/template@^0.14` headless hooks pre-wired
- ✅ Auth slot screens (SignIn, Signup, Forgot, Reset), Paywall 5-modal flow, PostAuthEffects, AppShell
- ✅ Brand-isolated semantic CSS vars (`--hook-color-*`)
- ✅ `business-rules.md` template — fill before authoring
- ✅ `bun run validate` — local probes catch the most common authoring mistakes
- ❌ NO Supabase, NO Stripe Elements, NO `useState` for domain state (use `usePersistedState`)

## Quick start

### Option 1 — GitHub template button (no CLI)
1. Browse to https://github.com/hook-apps/hook-starter-claudecode
2. Click **"Use this template" → "Create a new repository"**
3. Name it `<your-product-slug>` (kebab-case)
4. Clone the new repo locally

### Option 2 — `degit` (CLI, no fork)
```bash
npx degit hook-apps/hook-starter-claudecode my-product
cd my-product
git init && git add . && git commit -m "init from hook-starter-claudecode"
```

### Then (both options)
```bash
bun install

# 1. Fill business-rules.md (30–60 min — see template comments)
$EDITOR business-rules.md

# 2. Replace __SLUG__ everywhere with your product slug
# Files containing __SLUG__:
#   app.config.json, vite.config.ts, package.json, index.html,
#   src/screens/AppShell.tsx, public/manifest.webmanifest.template
# One-liner (macOS/Linux):
SLUG=my-product
grep -rl "__SLUG__" --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git . \
  | xargs sed -i.bak "s/__SLUG__/$SLUG/g" && find . -name "*.bak" -delete
# Rename manifest template:
mv public/manifest.webmanifest.template public/manifest.webmanifest

# 3. Open Claude Code (Claude reads CLAUDE.md auto)
claude

# 4. Build screens iteratively. Validate before each commit.
bun run validate
```

## What's wired (so you don't have to)

| Concern | Wired by |
|---|---|
| Auth (login, signup, forgot, reset) | `useLoginForm` / `useSignupForm` / `useForgotForm` / `useResetForm` from `@hook-sdk/template` |
| Auth state | `useAuth()` (template) — reactive |
| Subscription / paywall | `usePaywallState()` (template) |
| Persistence | `usePersistedState(key, default)` from `@hook-sdk/sdk` |
| Routing | `react-router-dom` inside AppShell with G37 redirect routes |
| Post-auth effects | `?verified=1` / `?paymentReturn=1` handled by `PostAuthEffects.tsx` |
| PWA manifest stub | `public/manifest.webmanifest.template` |
| Lib-mode build | `vite.config.ts` w/ libAssetsPlugin + cssInjectedByJs |
| Tailwind absolute paths | `tailwind.config.ts` w/ `fileURLToPath` |

## Project structure

```
.
├── source.jsx                       (golden-path entry, NEVER edit)
├── app.config.json                  (replace __SLUG__ with your slug)
├── business-rules.md                (FILL FIRST)
├── AGENTS.md                        (cross-tool agent contract)
├── CLAUDE.md                        (rules engine — Claude Code auto-loads)
├── package.json
├── vite.config.ts, tailwind.config.ts, tsconfig.json, postcss.config.js
├── biome.jsonc                      (lint + format)
├── index.html
├── .starter-version                 (1.0.0 — fork lineage)
├── public/
│   ├── assets/                      (logo, icons go here)
│   └── manifest.webmanifest.template
├── scripts/
│   ├── starter-check.ts             (probe-based validator)
│   └── starter-check.test.ts        (probe unit tests)
└── src/
    ├── main.tsx, index.css, i18n/
    ├── context/AppDataContext.tsx   (usePersistedState skeleton)
    ├── screens/
    │   ├── SignIn.tsx, Signup.tsx, Forgot.tsx, Reset.tsx
    │   ├── Home.tsx                 (post-auth landing stub)
    │   ├── AppShell.tsx             (BrowserRouter + Routes + redirects)
    │   ├── PostAuthEffects.tsx      (verified=1 / paymentReturn=1 handler)
    │   └── PaywallOverride.tsx      (orchestrates 5-modal flow)
    ├── pages/paywall/
    │   ├── PaymentMethodModal.tsx
    │   ├── CpfModal.tsx
    │   ├── CardFormModal.tsx
    │   └── PixQrModal.tsx
    └── components/branded/
        ├── MobileFrame.tsx
        └── LegalLinks.tsx
```

## Scripts

| Command | What |
|---|---|
| `bun run dev` | Vite dev server (port 5174) |
| `bun run build` | Lib-mode build → `dist/app.js` |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run validate` | Run starter-check probes |
| `bun run test` | Probe unit tests |
| `bun run lint` | Biome check |
| `bun run format` | Biome format |

## Sentinel

This starter ships with sentinel `HOOK-STARTER-CC-v1.0.0` in `AGENTS.md` and `CLAUDE.md`. `bun run validate` confirms lineage. Don't strip the sentinel — you lose verifiable provenance.

## License

MIT — see [`LICENSE`](./LICENSE).
