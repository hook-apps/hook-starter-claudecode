# AGENTS.md — hook-starter-claudecode

<!-- HOOK-STARTER-CC-v1.0.0 -->

> Cross-tool agent contract. Lovable, Cursor, Claude Code, Aider — all read root-level `AGENTS.md`. **For Claude Code, the canonical rules engine is `CLAUDE.md`** (longer, auto-loaded every session). This file is the short version for tools that don't read `CLAUDE.md`.

You are working in a **Hook app starter** (multi-tenant PWA platform: Vite + React + `@hook-sdk/sdk` + `@hook-sdk/template`). The starter wires auth, paywall, PWA install, push prompts, and route boundaries. **Your job is to add screens + brand. DO NOT touch plumbing.**

## Hard rules (non-negotiable)

- ❌ **Never import** `@supabase/*`, `@stripe/stripe-js`, `@stripe/react-stripe-js`. Hook owns the backend; SDK owns paywall.
- ❌ **Never edit** `source.jsx`. It carries the `@golden-path` banner.
- ❌ **Never inline** hex colors in JSX or CSS (`#ff5577`, `bg-[#ff5577]`, `style={{color:'#fff'}}`). Use semantic Tailwind classes (`bg-primary`, `text-foreground`) reading from `--hook-color-*` semantic vars in `src/index.css`.
- ❌ **Never write** raw `fetch` / `axios` calls — use `useHook()` from `@hook-sdk/sdk`.
- ❌ **Never add** SQL `REFERENCES` / `CASCADE` / `FOREIGN KEY` in migrations.

## DO

- ✅ **Use SDK headless hooks** from `@hook-sdk/template`: `useLoginForm`, `useSignupForm`, `useForgotForm`, `useResetForm`, `usePaywallState`, `useAuth`, `useAuthPrimitives`. The starter's `src/screens/SignIn.tsx`, `Signup.tsx`, etc. are the reference patterns.
- ✅ **Persist state** with `usePersistedState(key, default)` from `@hook-sdk/sdk`. Keys must be snake_case `^[a-z0-9][a-z0-9_.-]{0,127}$`. Register in `app.config.json#persistedKeys`.
- ✅ **Try/catch every mutation** with typed errors (`SdkError`, `SdkAuthError`, `SdkRateLimitError`, `SdkValidationError`).
- ✅ **Auth screens are SLOTS, not routes.** Pre-auth navigation uses `onNavigate` prop, not `useNavigate`.
- ✅ **Paywall = 5-modal flow** (PaywallOverride → PaymentMethodModal → CpfModal → CardFormModal | PixQrModal). Never a single Dialog. Asaas mention in ≥3 of 5 surfaces.
- ✅ **Fill `business-rules.md` FIRST** — declares persistence intent, paywall config, auth flags. Authoring without filling = silent data loss.
- ✅ **Self-validate before commit:** `bun run validate`.

## Shape contracts

- `hook.db.collection(X).list()` returns `{ docs, nextCursor }` — NOT `{ items }`.
- `hook.appData.get(key)` returns `{ value, ... } | null` — unwrap `?.value ?? null`.
- `hook.db.shared(X).list({limit})` capped at 100.
- Custom hooks returning objects MUST `useMemo` (else infinite re-render).

## When unsure

Read `CLAUDE.md` (this dir) for the long version. Don't invent translations or shortcuts; ask the user.
