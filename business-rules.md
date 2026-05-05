# Business Rules — `<slug>`

> **Filled by USER before invoking `/convert-lovable`.**
> Required input. The orchestrator refuses Phase A without this file.
> Place at: `<source-repo>/business-rules.md` (preferred) OR `<source-repo>/.hook/business-rules.md`.
>
> **Why this exists:** the converter cannot know which `useState` is "intentionally per-session" vs "should persist forever". Lovable apps frequently have callbacks that mutate state without persisting (this was G43 in the papomaterno conversion — silent data loss). This document declares your intent so the converter can:
> 1. Translate `useState` → `usePersistedState` only where you said so
> 2. Auto-populate `app.config.json.persistedKeys` (G50 batch prefetch)
> 3. Set canonical paywall defaults (G33/G36/G39/G40)
> 4. Let the reviewer flag ANY `useState` in domain Contexts you didn't declare (no silent slips)
>
> **Time to fill:** 30-60 min if you know your domain. Less if you've already done one.
>
> **Cross-check before saving:** `grep -r "useState" src/context*/ src/hooks/*Context*` — every match must appear in Section 4 or Section 5. Phase 0 will fail otherwise.

---

## 1. App Identity (REQUIRED)

| Field | Value | Notes |
|---|---|---|
| slug | `<kebab-case>` | must match output dir name |
| display_name | `<e.g. "Papo Materno">` | shown in PWA title bar |
| email_alias | `<e.g. "papomaterno">` | for Resend `From: name <{alias}@usehook.net>` |
| domain | `<one-liner: "guia de papinhas pra mães">` | what the app is, in 1 sentence |
| target_audience | `<e.g. "mães de bebês 0-12 meses">` | who it's for |
| primary_language | `pt-BR` / `en-US` / etc. | drives copy + locale defaults |

---

## 2. Subscription Model (REQUIRED if `has_paywall=yes`)

| Field | Value | Default | Notes |
|---|---|---|---|
| has_paywall | `yes` / `no` | `yes` | If `no`, skip Section 2 entirely |
| trial_type | `sem_cartao` / `com_cartao` / `nenhum` | `com_cartao` | **G33:** Asaas only supports `com_cartao` natively. `sem_cartao` requires custom implementation (out-of-scope by default). |
| trial_days | int | `7` | `0` if no trial |
| price_brl_cents | int | — | REQUIRED. e.g. `2990` for R$29.90 |
| recurrence | `monthly` / `yearly` / `weekly` | `monthly` | |
| mode | `pay_first` / `trial` / `free` | `pay_first` | **G39:** canonical for Asaas. Don't change without reading paywall-subscription-translation.md. |
| cpf_required | `yes` / `no` | `yes` | **G36:** Asaas creates customer with `cpfCnpj`; CPF must be collected before checkout, even on R$0 trial. |
| paywall_override | `yes` / `no` | `no` | If yes, app provides custom Paywall screen via `<AppRoot Paywall={CustomScreen}>`. Reviewer will check it doesn't depend on Router context (G29). |

**Asaas wiring (filled automatically by scaffolder; here for reference):**
- Webhook URL: `${API_HOST}/api/asaas/webhook` (G40 — `API_HOST` = Railway backend, NOT `PUBLIC_HOST` = CF Pages frontend)
- Subaccount must have `site` registered before `/subscriptions` calls (G42)

---

## 3. Auth Flow (REQUIRED)

| Field | Value | Default | Notes |
|---|---|---|---|
| has_signup | `yes` / `no` | `yes` | |
| has_forgot_password | `yes` / `no` | `yes` | drives `source.jsx` scaffold (template `has_forgot` var) |
| email_verification_required | `yes` / `no` | `yes` | drives `?verified=1` PostAuthEffects redirect (G28/G37/G38) |
| min_password_length | int | `8` | **G21:** must align in 3 layers — backend Zod, template hook, app placeholder text. Scaffolder wires it. |
| pre_auth_routes | comma-separated | `welcome,splash` | screens shown ONLY pre-auth (G20 — render inline in Login or as siblings to AuthGate, NOT under it) |
| post_auth_landing | path (e.g. `/`) | `/` | where to land after login. NOTE: **never** include `/signup`, `/login`, `/forgot` here (G35). |
| signup_anti_enum | `yes` / `no` | `yes` | **G28:** signup with already-registered email returns generic success (anti-enumeration). Backend response includes `message` field used by template (G34). |

---

## 4. Persistence Intent (REQUIRED — the core of this document)

**For EVERY `useState` in domain Context files** (`*Context.tsx`, `*Store.tsx`, custom hooks named `use*State`/`use*Store`), declare intent.

The analyzer will scan your source and flag any `useState` you forgot to declare here. Phase 0 fails if there are mismatches.

| Slice (variable name in code) | Source file | Persist? | Key (snake_case) | Default value | Notes |
|---|---|---|---|---|---|
| `weekMenu` | `src/context/MomdayContext.tsx` | `yes` | `week_menu` | `[]` | per-user week menu |
| `shoppingList` | `src/context/MomdayContext.tsx` | `yes` | `shopping_list` | `[]` | |
| `favorites` | `src/context/MomdayContext.tsx` | `yes` | `favorites` | `[]` | |
| `notificationsEnabled` | `src/context/MomdayContext.tsx` | `yes` | `notifications_enabled` | `false` | |
| `celebration` | `src/context/MomdayContext.tsx` | `NO` (volatile) | — | `null` | see Section 5 |
| `sosUsedCount` | `src/context/MomdayContext.tsx` | `yes` | `sos_used_count` | `0` | |

**Rules:**
- Every `useState` in a domain Context MUST appear here OR in Section 5 (volatile). No exceptions.
- Keys MUST be `snake_case` — backend regex rejects camelCase (G46). Analyzer rejects too.
- Default value: literal JSON value or `null`. Used by `usePersistedState(key, default)`.
- One row per slice. If a Context exposes a complex object, decide whether to persist as one blob or split into multiple slices (one row each).

---

## 5. Volatile By Design (REQUIRED if any slice in §4 marked `NO`)

For each volatile slice, document **WHY** it should NOT persist (so reviewer doesn't try to "fix" it as a bug):

- **`celebration`** — per-session animation state. Should reset on every cold mount; persisting would replay celebration on every page load.
- **`<your slice>`** — `<reason>`

---

## 6. Transactional Surfaces (REQUIRED)

User actions where **data loss is unacceptable** — must persist + survive crash + survive offline (best effort).

Reviewer cross-checks that each transactional surface:
1. Calls a persist API (`hook.appData.set` or `hook.db.collection().update`)
2. Is wrapped in `try/catch` (per `docs/19-golden-template.md`)
3. Has user-visible error feedback on failure

Format: free-form list paired with code surface (component / function name):

- `<e.g. "marcar receita do dia como feita">` → `Recipe.markAsDone`
- `<e.g. "completar lição">` → `Lesson.markComplete`
- `<e.g. "swap de receita semanal">` → `WeekMenu.swapRecipe`
- `<e.g. "adicionar item à lista de compras">` → `Shopping.addItem`

---

## 7. Domain Rules (OPTIONAL)

Free-form constraints, business invariants, edge cases the app expects. Helps reviewer judge whether code is "right" beyond just "compiles":

- `<e.g. "Idade do bebê: 0-12 meses (drive content filters)">`
- `<e.g. "Max 7 receitas por semana (UI cap, not DB constraint)">`
- `<e.g. "Lições gated por subscription tier — não mostrar locked content sem hint">`

---

## 8. Off-Platform Integrations (OPTIONAL)

External systems the app touches. Used by reviewer + scaffolder to wire stubs:

| Type | Identifier | Trigger | Notes |
|---|---|---|---|
| push template | `payment_confirmed` | webhook ASAAS payment confirmed | |
| push template | `weekly_recap` | cron Sunday 19h | |
| email trigger | `welcome` | post-signup | uses Resend; subject from app.config |
| email trigger | `payment_reminder` | trial ends in 24h | |
| analytics event | `conversion_signup` | post-signup happy path | PostHog |
| analytics event | `conversion_payment` | webhook payment | PostHog |

---

## 9. Out-of-Scope (RECOMMENDED)

Features explicitly deferred — prevents reviewer from flagging them as "missing":

- `<e.g. "Cross-tab sync of shopping list">`
- `<e.g. "Offline mode for recipes (cache-only fallback OK)">`
- `<e.g. "Native share API for menu (use Web Share where available)">`
- `<e.g. "Stripe / PayPal as alternative payment">`
- `<e.g. "Dark mode toggle">`

---

## 11. Env Targets (REFERENCE — filled by scaffolder, not by user)

> Reference table — Phase D scaffolder emits 3 setup scripts (one per env) at Phase G of skill v2.1.0+. Apps don't need to fill anything here; this exists so devs know what to expect post-conversion.

| Env | Backend host | Bundle host | Asaas mode | Master DB |
|---|---|---|---|---|
| local | `http://localhost:3000` | `http://localhost:3000` | `mock` | local Postgres (`bun run dev:postgres && bun run dev:bootstrap` em `/Users/ryan/Developer/hook`) |
| staging | `https://staging-api.usehook.net` | `https://staging-bundles.usehook.net` | `sandbox` | Railway hook-staging |
| production | `https://api.usehook.net` | `https://bundles.usehook.net` | `production` | Railway hook-prod |

> **Note:** local + staging são unrestricted (mock cap é infinito; sandbox cap é per W5 dossier ~10 subcontas). Production exige Asaas homologação completa antes de scale (ver `docs/asaas-homologacao-checklist.md`). Setup scripts: `bun run env:setup:{local,staging,production}`. Production refuses without `ALLOW_PROD=true`.

---

## Validation checklist (run mentally before saving)

- [ ] Sections 1, 3, 4, 6 are filled (HARD REQUIRED)
- [ ] Section 2 is filled if `has_paywall=yes`
- [ ] Every `useState` in `src/context*/`, `src/store*/`, `src/hooks/*Context*` appears in §4 OR §5
- [ ] All persistence keys in §4 are `snake_case`
- [ ] All §6 transactional surfaces map to a real component or function
- [ ] §9 lists features you know are missing so reviewer doesn't waste cycles flagging them

When ready, save and invoke: `/convert-lovable <path-to-this-source-repo>`.
