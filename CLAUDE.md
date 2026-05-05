# CLAUDE.md — hook-starter-claudecode (rules engine)

<!-- HOOK-STARTER-CC-v1.0.0 -->

> **Status:** auto-loaded by Claude Code in every session opened inside this directory.
> **Audience:** Claude Code (and humans reviewing what Claude is doing).
> **Version:** 1.0.0 — distilled from internal Hook conversion catalogs + 124 catalogued gotchas.
> **Cross-tool short version:** `AGENTS.md` (same dir) for Lovable / Cursor / Aider.

This is a **Hook product starter** (un-branded base, Claude Code path). You are NOT in a Lovable repo. The rules below are stricter than generic React guidance; follow them or `bun run validate` will reject the work.

---

## 0. Read first

1. **Open `business-rules.md`.** If sections marked `(REQUIRED)` are still TODO, STOP. Ask the user to fill them. Authoring code while unfilled = silent data loss; persistence/auth/paywall decisions depend on it.
2. **Read `app.config.json`** (replace `__SLUG__` with your product slug if not done already) so you know the slug, paywall mode, auth flags, persistedKeys.
3. **Read `source.jsx`** so you understand which files are slot-wired into AppRoot.
4. **Never edit `source.jsx`** unless explicitly asked. It carries the `@golden-path` banner and CI rejects edits without the `template-update` PR label.

---

## 1. Forbidden imports — these will fail validation

| Forbidden | Why | Use instead |
|---|---|---|
| `@supabase/supabase-js` | Hook has its own backend (Hono) | `@hook-sdk/sdk` |
| `@stripe/stripe-js`, `@stripe/react-stripe-js` | Hook uses Asaas hosted checkout | `usePaywallState` from `@hook-sdk/template` |
| `@supabase/auth-helpers-*` | n/a | `useLoginForm`/`useSignupForm`/etc from `@hook-sdk/template` |
| Direct `react-router-dom` *outside* AppShell | Auth screens are slots, not routes | `onNavigate` prop in slot components |
| `next-themes` | dead by default; only allowed if dark-mode shipped | remove unless used |
| `@tanstack/react-query` providers wrapping `<AppRoot>` | shadows our context | mount provider INSIDE `<AppShell>` if needed |

If a Lovable port still has `import { supabase } from '@/integrations/supabase/client'`, **rewrite it** per `.claude/skills/hook-conversion-shared/catalog/supabase-to-hookdb.md` and `auth-translation.md`. Don't preserve.

---

## 2. Required imports (correct module sources)

```ts
// auth state (reactive)
import { useAuth } from '@hook-sdk/template';   // ✅ NOT '@hook-sdk/sdk'

// auth form hooks (login/signup/forgot/reset screens)
import {
  useLoginForm,
  useSignupForm,
  useForgotForm,
  useResetForm,
  useAuthPrimitives,          // escape hatch — settings, NOT login screens
} from '@hook-sdk/template';

// paywall state
import { usePaywallState } from '@hook-sdk/template';

// data layer (db + appData + upload)
import { useHook, usePersistedState } from '@hook-sdk/sdk';
import {
  SdkError,
  SdkAuthError,
  SdkRateLimitError,
  SdkValidationError,
} from '@hook-sdk/sdk';

// asset URLs (lib-mode safe)
import { useAsset } from '@hook-sdk/sdk';
```

`useAuthPrimitives` is for **settings/account pages** (logout, change password, change email). Using it inside Login/Signup/Forgot is wrong tool — emit catalog-gap signal instead.

---

## 3. SDK shape contracts — these break silently if you guess

### Collections — `hook.db.collection(name)` (per-user)

```ts
const hook = useHook();

// LIST — returns { docs, nextCursor }, NOT { items } (G23)
const { docs, nextCursor } = await hook.db.collection('habits').list({
  limit: 50,                    // default 50; cap depends on backend
  orderBy: 'created_at',        // 'created_at' | 'updated_at' only
  order: 'desc',
});
setHabits(docs ?? []);          // defensive default

// READ — throws on 404
const doc = await hook.db.collection('habits').read(id);
const { id: _id, data, createdAt, updatedAt, ownerId } = doc;

// CREATE
const created = await hook.db.collection('habits').create({ data: { name: 'Meditate' } });

// UPDATE — replaces full data; merge yourself if partial
const cur = await hook.db.collection('habits').read(id);
await hook.db.collection('habits').update(id, { data: { ...cur.data, done: true } });

// DELETE
await hook.db.collection('habits').delete(id);
```

### Shared catalogs — `hook.db.shared(name)` (cross-user, read-mostly)

```ts
// limit ≤ 100 — backend caps it (G92). Don't pass big numbers.
const { docs } = await hook.db.shared('recipes').list({ limit: 100 });
// no .read, no .update, no .delete on shared — emit sdk-gap if needed
```

### appData — `hook.appData` (per-user KV singleton)

```ts
// GET — returns { key, value, updated_at } | null. NOT the value directly. (G24)
const res = await hook.appData.get('profile');
const profile = res?.value ?? null;        // unwrap .value, fall back to null

// SET
await hook.appData.set('profile', { name: 'Ryan', kids: 2 });

// Partial update — read current, spread, set
const cur = await hook.appData.get('profile');
const prev = cur?.value ?? null;           // null-safe destructure (papomaterno R3)
await hook.appData.set('profile', { ...(prev as object | null), name: 'New' });
```

### appData key regex — backend rejects everything else (G46)

```
KEY_RE = /^[a-z0-9][a-z0-9_.-]{0,127}$/
```

- ASCII lowercase, digits, `.`, `-`, `_` only.
- First char must be `[a-z0-9]`.
- Max 128 chars.
- camelCase / PascalCase → 400 `appdata.invalid_key`.

```
profileData → profile
userPreferences → preferences
profile.avatarUrl → profile.avatar_url
weekMenu → week_menu
```

### Upload — `hook.upload(file)`

```ts
const { url } = await hook.upload(file);   // single-shot only
// no .delete, no .download (use fetch(url)), no resumable, no explicit path
```

For Supabase Storage migrations see G122 in `known-gotchas.md`.

### Custom hooks returning objects MUST useMemo (G27)

```ts
// ❌ — new object ref every render → infinite re-render in consumers
function useThing() {
  return { a, b };
}

// ✅
function useThing() {
  return useMemo(() => ({ a, b }), [a, b]);
}
```

### Lovable patterns that don't translate — emit `catalog-gap`

| Source | Reason |
|---|---|
| `.in('id', [...])` | Hook has no `.in()` |
| `.ilike('name', '%x%')` | no LIKE / full-text |
| `.upsert(...)` | no upsert primitive |
| `.select('*, relation(*)')` (joins) | no joins |
| `.range(N, M)` with N>0 | cursor pagination only |
| `count(*)` | no count primitive |
| `REFERENCES <table> ON DELETE CASCADE` | FKs forbidden (G124) — handler-level cascade |
| `supabase.storage.from(...)` | only single-shot `hook.upload()` (G122) |
| `supabase.channel(...).subscribe()` | no realtime — fall back to polling |

Don't invent a translation. If unsure, ask the user.

---

## 4. Architecture rules — common bugs

### Auth screens are SLOTS, not routes (G35)

```jsx
// ✅ — passed as AppRoot props, navigation via onNavigate prop
<AppRoot Login={SignIn} Signup={Signup} Forgot={Forgot}>...</AppRoot>

// ❌ — never wire /signup as a router route at the top level
<Route path="/signup" element={<Signup />} />   // breaks with NotFound
```

`useNavigate('/signup')` from inside an authed route is dead code (the auth screen is unreachable as a URL). Strip it.

### AuthGate boundary (G18, G20)

- Pre-auth screens (Splash, Welcome) live INSIDE the Login slot or as sibling shell — NOT under AuthGate's authed children.
- Authed-only contexts (BrandedProvider, AppDataProvider) mount inside `<AppShell>`. Auth-screen descendants can't reach them.

### Pre-auth wizard buffer flush (G24, G67)

Onboarding wizard data collected pre-auth → buffer with `usePersistedState('onboarding_buffer', ...)` → flush in **AppShell** post-signup effect (NOT inside Signup, which unmounts at AuthGate flip).

```jsx
// In AppShell:
const { user } = useAuth();
const hook = useHook();
const [buf, setBuf] = usePersistedState<OnboardingData | null>('onboarding_buffer', null);

useEffect(() => {
  if (!user || !buf) return;
  (async () => {
    try {
      const cur = await hook.appData.get('profile');
      const prev = cur?.value ?? null;
      await hook.appData.set('profile', { ...(prev as object | null), ...buf.profile });
      setBuf(null);
    } catch (err) {
      // surface via toast; don't silent-swallow (G119)
    }
  })();
}, [user, buf, hook]);
```

### Mutations always typed try/catch (G7)

```jsx
try {
  await hook.db.collection('X').create({ data });
} catch (err) {
  if (err instanceof SdkRateLimitError) toast(`Aguarde ${err.retryAfter}s`);
  else if (err instanceof SdkValidationError) setFormError(err.message);
  else if (err instanceof SdkAuthError) {} // AuthGate handles
  else toast('Não consegui salvar. Tenta de novo.');
}
```

NEVER bare `await hook.db...` for mutations. NEVER `try { await ... } catch (e) { return null }` (G119 — silent failure swallowed).

### `submit()` returns Promise<boolean> (G32)

```jsx
const ok = await submit();
if (!ok) return;            // do NOT branch on `error` here — stale closure

useEffect(() => {            // success/error toast HERE, keyed on [error]
  if (!error) return;
  toast.error(error.message);
}, [error]);
```

### `useMemo`/`useCallback` deps with async state (G81)

If a callback references state that loads async, `deps: []` makes the closure stale forever. Always include the async-loaded state in deps.

### Hooks BEFORE early returns (G82)

React error #310 in prod. Every hook MUST run on every render. Place all `useState`/`useEffect`/`useMemo` at top of component, BEFORE any `if (loading) return ...`.

---

## 5. Brand isolation — 6 file types only

Skill 2 (`hook-personalization`) edits ONLY these files when applying creator brand:

```
tailwind.config.ts
src/index.css
app.config.json
public/assets/
src/copy/<creator>.ts          (per-creator copy overrides; optional)
src/i18n/<locale>.json
```

**Anything else you edit in this directory is product-level** and affects every creator. PRs touching non-brand files need a `product-approved` label. PRs touching files outside the 6 above for creator-specific logic need `creator-custom`.

In CLAUDE.md author mode you generally edit product-level. Don't put brand colors / brand copy here. Use:

- `--hook-color-*` semantic vars, not `#hex` literals (G3)
- `t('key')` for copy, not hardcoded strings
- `useAsset('/assets/foo.png')` for asset URLs

---

## 6. Paywall — 5-file modal flow REQUIRED

Per `paywall-subscription-translation.md` Skill v2.3.0. NEVER a single Dialog with everything inside. Always:

```
PaywallOverride          — orchestrator (uses usePaywallState)
PaymentMethodModal       — picker: Cartão (recommended) | Pix
CpfModal                 — collects CPF (G36; required for Asaas)
CardFormModal            — full card form
PixQrModal               — QR + copia-cola, auto-close on paid
```

Asaas mention required in ≥3 of 5 surfaces (regulatory — Asaas Playbook BCB/CVM). Validator `paywall-modal-flow.sh` greps for "Asaas" string.

`PaywallOverride` returns `null` when status is `active|trialing|past_due` (G116). Don't depend on Router context inside it — Paywall slot renders OUTSIDE BrowserRouter.

---

## 7. Persistence — declare intent in business-rules.md §4

Every domain `useState` in a `*Context.tsx` / `*Store.tsx` file MUST be declared in `business-rules.md` §4 (persisted) or §5 (volatile-by-design).

- **Persisted:** swap `useState` for `usePersistedState(key, default)`. Key is snake_case (G46). The SDK debounces writes + survives refresh.
- **Volatile (intentional):** keep `useState` AND list in §5 with WHY (e.g., `celebration` modal — should reset on refresh).

UI-only state (modal open/closed, search query, hover) stays `useState` and is fine without §5 declaration UNLESS in a domain Context.

Bug: a callback that only does `setState` without persistence is **silent data loss on refresh** (G43). Reviewer flags every such callback in domain Contexts.

---

## 8. Self-validate before commit

```bash
bun run validate
```

Runs `scripts/starter-check.ts` — curated probes covering the most common authoring mistakes:
- Sentinel intact (`HOOK-STARTER-CC-v1.0.0` in `AGENTS.md` / `CLAUDE.md`)
- `.starter-version` matches expected
- No `@supabase/*` deps in `package.json`
- No forbidden imports in `src/` (`@supabase`, `@stripe/stripe-js`)
- `business-rules.md` not skeleton (no TODO markers in `## App-specific overrides`)
- `app.config.json` (or `app.config.template.json`) present
- No leftover `__SLUG__` placeholders outside the template file

Expected first-run failures (intentional):
- `probeBusinessRulesNonSkeleton` fails until you fill the template
- `probeSlugSubstituted` fails until you rename `app.config.template.json` → `app.config.json` with your slug

Other failures = real bugs; fix them before committing.

For the FULL ~56 platform validators, the product needs to land in the `hook-infra` monorepo (engineering territory — Skill 2 personalization + Skill 3 setup will run them as part of deploy).

---

## 9. Where to write what

```
src/screens/         — visual layer; one file per screen. Import from '@hook-sdk/template'.
src/components/      — reusable primitives (Button, Card). Visual only.
src/components/branded/  — Lovable-mirror primitives (MobileFrame, LegalLinks).
src/context/         — domain state. Use usePersistedState. Mount in AppShell.
src/data/            — seed data, constants, content arrays.
src/lib/             — pure helpers (no React, no SDK).
src/hooks/           — custom React hooks (must useMemo if returning object).
src/i18n/            — locale dictionaries.
src/copy/<creator>.ts  — creator copy overrides (Skill 2 territory; rare here).
public/assets/       — static assets. Reference via useAsset().
```

NEVER:
- `src/integrations/supabase/` — leftover Lovable, delete
- `supabase/migrations/` — Lovable, delete (Hook backend owns schema)
- `next.config.*` — Hook is Vite, not Next.js

---

## 10. Top 30 gotchas — one-liners (full catalog is engineering-internal)

| # | One-liner |
|---|---|
| G3 | CSS var prefix is `--hook-color-*`, not `--<brand>-*` |
| G7 | Mutations MUST have try/catch with typed errors |
| G11 | React Query provider goes INSIDE AppRoot, not outside |
| G15 | Tailwind `content` paths must be absolute (fileURLToPath) |
| G16 | CSS inlined via `vite-plugin-css-injected-by-js`; no separate style.css |
| G17 | BrowserRouter `basename=/app/<slug>` required |
| G18 | AuthGate children can't reach AppShell-scoped contexts |
| G20 | Pre-auth Splash/Welcome lives inside Login slot, not under AuthGate |
| G21 | MIN_PASSWORD aligned in 3 layers (backend Zod / template / placeholder) |
| G23 | `.list()` returns `{ docs, nextCursor }`, NOT `{ items }` |
| G24 | `appData.get(k)` returns `{ value, ... } \| null`; unwrap `.value` null-safe |
| G27 | Custom hooks returning objects MUST `useMemo` |
| G31 | Vite lib mode + libAssetsPlugin (else assets become base64 in app.js) |
| G32 | `submit()` returns `Promise<boolean>`; toast errors via `useEffect([error])` |
| G34 | Backend signup response includes `message` field on happy path |
| G35 | `nav('/signup'/'login'/'forgot')` in preserved code → NotFound |
| G36 | Paywall MUST collect CPF before `checkout()` (Asaas requirement) |
| G37 | Pre-auth URLs need redirect Routes in AppShell |
| G38 | `?verified=1` / `?paymentReturn=1` need PostAuthEffects handler |
| G39 | Default `mode='trial'` is wrong for Asaas; use `pay_first` |
| G40 | Asaas webhook URL = `${API_HOST}`, not `${PUBLIC_HOST}` |
| G43 | Mutation callbacks that only `setState` = silent data loss |
| G46 | `appData` keys: snake_case `^[a-z0-9][a-z0-9_.-]{0,127}$` |
| G48 | useEffect regenerates derived state, wiping persisted state |
| G50 | Apps declare `persistedKeys` in `app.config.json` for batch prefetch |
| G81 | `useMemo`/`useCallback` deps `[]` + async state → permanent stale closure |
| G82 | Hooks called after early return = React error #310 in prod |
| G92 | `hook.db.shared(X).list({limit})` capped at 100; don't chunk-pass big numbers |
| G116 | PaywallOverride returns null when sub is active/trialing/past_due |
| G118 | Legacy → appData merge is legacy-wins, NOT server-wins |
| G119 | `try { ... } catch (e) { return null }` in share-flow swallows diagnostics |
| G122 | `supabase.storage.*` → `hook.upload()` (single-shot only) |
| G124 | FK `REFERENCES` forbidden; handler-level cascade |

For new gotchas during your work: report to engineering. They land in the internal catalog and may surface in this CLAUDE.md on next starter version bump.

---

## 11. Common patterns — copy-paste

### List + create + delete

```jsx
const { docs: items } = await hook.db.collection('items').list({ orderBy: 'created_at', order: 'desc' });

try {
  await hook.db.collection('items').create({ data: { name } });
} catch (err) {
  if (err instanceof SdkRateLimitError) toast(`Aguarde ${err.retryAfter}s`);
  else toast('Falhou. Tenta de novo.');
}

try {
  await hook.db.collection('items').delete(item.id);
} catch (err) {
  toast('Não consegui apagar.');
}
```

### Singleton profile via appData

```jsx
const cur = await hook.appData.get('profile');
const profile = cur?.value as Profile | null;
if (!profile) {
  // first-time user — render onboarding
}

await hook.appData.set('profile', { ...profile, name: newName });
```

### Persistence-driven domain Context

```jsx
import { usePersistedState } from '@hook-sdk/sdk';

export function AppDataProvider({ children }) {
  const [shoppingList, setShoppingList] = usePersistedState<Item[]>('shopping_list', []);
  // callbacks stay identical to useState — usePersistedState matches signature
  const addItem = useCallback((item) => setShoppingList(prev => [...prev, item]), []);
  ...
}
```

### File upload + persist URL

```jsx
const { url } = await hook.upload(file);
await hook.appData.set('profile', { ...profile, avatar_url: url });
```

---

## 12. When you're unsure

Don't guess. Two safe moves:

1. **Re-read this file + `AGENTS.md`** — most rules are codified here.
2. **Ask the user.** Never invent translations or shortcuts.
3. **Engineering escalation** — if SDK shape, validator, or catalog rule disagrees with what the user asks, flag for engineering review (sdk-gap / catalog-gap / starter-bug).
