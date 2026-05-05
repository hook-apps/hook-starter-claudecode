# Handoff — Pedro: dois caminhos de prototipação Hook

**Para:** Pedro (CPO / produto)
**De:** Ryan + eng (2026-05-05)
**Status:** entregável — pronto pra usar

> **TL;DR:** você agora tem 2 caminhos pra criar protótipos de produto Hook. Os dois são oficiais, os dois funcionam, escolha por cenário (não por preferência absoluta).
>
> **Caminho A — Lovable + conversor.** Continua igual. Você prototipa visualmente no Lovable, depois eng roda `/convert-lovable` pra extrair o produto. Ferramenta visual rápida pra explorar UX.
>
> **Caminho B — Claude Code nativo (NOVO).** Você usa o template `hook-apps/hook-starter-claudecode` (público, GitHub template). Clone, abre Claude Code dentro do diretório, e o Claude já sabe das regras (CLAUDE.md auto-loaded). Iteração direta em formato Hook = zero conversão depois.
>
> Os dois caminhos chegam no mesmo destino: deployable Hook product. Skill 2 (branding) e Skill 3 (provisioning) consomem ambos identicamente.

---

## 0. Pre-flight checklist

Antes de começar QUALQUER caminho, garante:

```bash
# 1. Bun >= 1.0
bun --version

# 2. Claude Code instalado (https://claude.com/claude-code)
which claude

# 3. (opcional, só pra Caminho A) repo Hook clonado
cd ~/Developer/hook
git status
```

Se algum desses falhar, me chama (Ryan) **antes** de tentar contornar.

---

## 1. Decision matrix — qual caminho usar

| Cenário | Caminho |
|---|---|
| Quero explorar visual sem código (UI/copy/layout primeira vez) | **Lovable** |
| Já tenho ideia clara da UX, quero ir direto pro deployable | **Claude Code nativo** |
| Tenho Lovable existente que precisa virar produto Hook | **Lovable + `/convert-lovable`** |
| Iteração rápida em paywall/auth/data wiring | **Claude Code nativo** (Lovable não conhece o SDK Hook) |
| Cliente/CPO quer ver no celular ASAP, com URL pública | **Lovable** (preview hospedado é grátis e instantâneo) |
| Já tive 3+ rounds de conversão com o mesmo padrão e cansei | **Claude Code nativo** (elimina o tax) |
| Mudança brand-only num produto que já existe | **NENHUM dos dois** — Skill 2 (branding) faz isso |

A regra de bolso: **Lovable pra explorar; Claude Code pra concretizar.** Nada te impede de começar em Lovable, validar com cliente, e depois reescrever em Claude Code (na real, esse é o fluxo recomendado pra produtos novos com cliente novo).

---

## 2. Caminho A — Lovable + conversor (existente)

Este caminho **não mudou**. Você usa do jeito que sempre usou.

**Workflow:**

1. Prototipa no Lovable normalmente (`https://lovable.dev`).
2. Antes do conversor rodar, o `business-rules.md` precisa estar preenchido na raiz do Lovable. Template em `hook-org/hook-infra/.claude/skills/hook-conversion-shared/templates/business-rules.md.template` (pede pra eng te dar acesso/cópia).
3. Eng roda no repo Hook:
   ```bash
   /convert-lovable ~/Developer/lovable-prototypes/<lovable-name> <product-slug> <pilot-creator-slug> --apply
   ```
4. Espera 8–15 min (~$5–15 em tokens).
5. Output: produto un-branded em hook-infra + brand extraído em hook-infra/hook/creators/.

**Quando dá ruim:**

- Phase 0 rejeita: `business-rules.md` ainda tá com TODOs. Volta, preenche, eng re-roda.
- Phase B aborta com `catalog-gap`: o conversor encontrou um padrão Lovable que não sabe traduzir. Manda o output pro eng — adiciona no catálogo.
- Phase E falha N validators: leia o output (cada validator imprime arquivo:linha + sugestão). Corrige no Lovable OU edita pós-conversão.

**Sibling repo Lovable:** `hook-apps/hook-starter-lovable` (público) é um starter pré-convertido pra Lovable usar via GitHub integration. Reduz retrabalho de conversão. Vale conferir.

---

## 3. Caminho B — Claude Code nativo (NOVO)

### 3.1. Workflow em 5 passos

```bash
# 1. Clone via GitHub template (browser) OU degit (CLI)
#    Browser: https://github.com/hook-apps/hook-starter-claudecode
#             → "Use this template" → "Create a new repository"
#             → name: <your-product-slug>
#    OR CLI:
npx degit hook-apps/hook-starter-claudecode <your-product-slug>

# 2. Entra no diretório
cd <your-product-slug>

# 3. Substitui __SLUG__ pelo slug do produto + renomeia manifest
SLUG=<your-product-slug>
grep -rl "__SLUG__" --exclude-dir=node_modules --exclude-dir=.git . \
  | xargs sed -i.bak "s/__SLUG__/$SLUG/g" && find . -name "*.bak" -delete
mv public/manifest.webmanifest.template public/manifest.webmanifest

# 4. Preenche business-rules.md (CRÍTICO — 30–60 min)
$EDITOR business-rules.md

# 5. Instala + abre Claude Code
bun install
claude

# (em qualquer momento, antes de commitar)
bun run validate
```

### 3.2. Por que `business-rules.md` PRIMEIRO

Resposta curta: porque G43 (silent data loss bug observado em apps reais).

Resposta longa: o Hook tem ~124 gotchas catalogadas internamente. G43 é uma das mais perigosas — apps Lovable frequentemente tinham mutation callbacks que só faziam `setState`, sem persistir. No refresh, dado some. **Sem o `business-rules.md` declarando intent (persist vs volátil) por slice de state, o Claude (ou eu, ou você) não tem como decidir qual `useState` deve virar `usePersistedState`.** Aí ele chuta. Aí dado some.

A seção §4 do template (`Persistence Intent`) força você a listar TODO `useState` em domain Contexts e dizer "persist=yes/no". Faz isso uma vez, antes de escrever screen, e o resto do desenvolvimento fica seguro.

`bun run validate` (probes locais) checa se você não esqueceu de filling. Se esquecer, falha.

### 3.3. Como rodar dev preview

```bash
bun run dev
# vite dev server porta 5174
```

Pra preview no shell Hook real (auth/paywall/SDK funcionando) — pede pra eng integrar no monorepo (passo de Skill 2 + Skill 3).

### 3.4. Onde o Claude Code lê as regras

`CLAUDE.md` (raiz do projeto que você acabou de clonar) é auto-loaded toda sessão. Você não precisa mostrar pra ele — ele lê. Se você abrir o Claude Code de outro diretório, o CLAUDE.md daquele diretório carrega; nesse caso, Claude pode não conhecer as regras do produto. **Sempre abra Claude Code dentro do diretório do produto.**

`AGENTS.md` (mesmo dir) é a versão curta cross-tool — Lovable, Cursor, Aider também leem. Útil se você decidir trocar de ferramenta no meio do produto.

---

## 4. Regras de engajamento — Claude Code nativo (TL;DR)

Tudo abaixo está detalhado em `<your-product-slug>/CLAUDE.md`. Resumo:

1. **Imports proibidos:** `@supabase/supabase-js`, `@stripe/stripe-js`, Supabase Storage, Supabase Realtime. `bun run validate` rejeita.
2. **Imports corretos:** `useAuth`/`useLoginForm`/`useSignupForm`/`useForgotForm`/`useResetForm` de `@hook-sdk/template`. `useHook`, `usePersistedState` de `@hook-sdk/sdk`.
3. **Shape:** `hook.db.collection(X).list()` retorna `{ docs, nextCursor }` — NÃO `{ items }`.
4. **appData:** `hook.appData.get(k)` retorna `{ value, ... } | null`. Sempre desempacota com `?.value ?? null`.
5. **appData keys:** snake_case, regex `^[a-z0-9][a-z0-9_.-]{0,127}$`. Backend rejeita camelCase com 400.
6. **Auth screens são SLOTS, não rotas.** Passa como prop pro `<AppRoot Login={SignIn}>`. Navegação entre telas auth = `onNavigate` prop, não `useNavigate`.
7. **Mutations sempre try/catch tipado** com `SdkError`/`SdkAuthError`/`SdkRateLimitError`/`SdkValidationError`.
8. **Brand isolation 6 arquivos:** `tailwind.config.ts`, `src/index.css`, `app.config.json`, `public/assets/`, `src/copy/<creator>.ts`, `src/i18n/<locale>.json`. Mais nada. Skill 2 só edita esses.
9. **Paywall = 5 modais, NUNCA Dialog único.** `PaywallOverride` orquestra → `PaymentMethodModal` → `CpfModal` → `CardFormModal | PixQrModal`. Selo "Asaas" em ≥3 dos 5.
10. **Self-validate:** `bun run validate` antes de cada commit. 7 probes — sentinela, version, no Supabase, no forbidden imports, business-rules não-skeleton, app.config presente, __SLUG__ substituído.
11. **`source.jsx` é golden-path.** NÃO edita.

---

## 5. Após prototipar — caminho deploy (igual pros 2 paths)

Você (Pedro) **NÃO** faz isso — engenharia faz. Pra contexto:

1. **Skill 2 — `hook-personalization`** aplica brand do creator.
2. **Skill 3 — `hook-setup`** provisiona infra (DB / DNS / Asaas / R2 / Resend) por env (local | staging | production).

Você só precisa garantir que o produto base passa nos probes locais. Quando tudo passar, abre PR / manda link pra eng integrar.

---

## 6. FAQ

**"Validator (probes) falhou. E agora?"**
Lê o output — cada probe imprime nome + razão + sugestão. As 2 falhas esperadas no início são `business-rules-non-skeleton` (preencha) e `slug-substituted` (rode o sed do passo 3). Resto = bug real.

**"Preciso de feature que o SDK Hook não tem (ex: realtime, full-text search)."**
Flag como `sdk-gap`. Comenta no PR ou abre issue. Engenharia avalia se vai entrar no SDK ou se tem workaround. **Nunca instala lib paralela** — quebra a estabilidade da plataforma.

**"Quero adicionar dependência nova."**
Adiciona em `app.config.json.dependencies_allowlist`. Mas: **prefira NÃO adicionar.** Cada dep nova é mais um potencial CSP/CORS gotcha. Se a lib não está em outros produtos Hook, pergunta antes.

**"Posso editar `source.jsx`?"**
Não. Golden-path. CI bloqueia.

**"Posso usar shadcn?"**
Sim, mas: G121 — `style: "default"` foi deprecado em mar/2026; CLI v4 só aceita `style: "new-york"`.

**"O Claude Code não está lendo o CLAUDE.md."**
Confirma que abriu dentro do diretório do produto (`claude` em `<your-product-slug>/`). Se tiver dúvida, pergunta no chat: "What's in the CLAUDE.md?" — se ele não souber, abriu no lugar errado.

**"Posso commitar com probe falhando se for emergência?"**
Não. Probes são gates por motivo. Se for impasse real, me chama — eu reviso o probe (talvez o probe esteja errado, não o código).

---

## 7. Quando escalar pra Ryan / engenharia

- Probe rejeita algo que parece **bug do probe**, não do código.
- SDK não cobre o caso de uso (sdk-gap).
- `business-rules.md` schema não acomoda o que o produto precisa (paywall 3 tiers, trial ≠ 7d, etc).
- Você quer entender PORQUE uma regra existe (cada regra tem um G<N> documentando o incidente que motivou).

Canal: WhatsApp Ryan ou comentário em PR.

---

## 8. Não-deliverables (escopo desse handoff)

Esse documento NÃO cobre:

- **Branding (cores, logo, copy):** Skill 2 territory. Você deixa o produto neutro (semantic vars `--hook-color-*`, sem cores hardcoded). Eng roda Skill 2 quando for hora de aplicar brand de creator específico.
- **Provisioning (DNS, DB row, Asaas subaccount):** Skill 3 territory.
- **Drift sync entre creators:** Skill 4 territory.
- **Lovable design discipline:** se você quer melhorar como começa um Lovable, vê `hook-apps/hook-starter-lovable` (sibling público).

---

## 9. Referências

| Documento | Pra que |
|---|---|
| `<your-product-slug>/CLAUDE.md` | Rules engine — auto-loaded pelo Claude Code (LEIA UMA VEZ) |
| `<your-product-slug>/AGENTS.md` | Versão curta cross-tool (Lovable / Cursor / Aider) |
| `<your-product-slug>/business-rules.md` | Template estruturado — preenche antes de codar |
| `https://github.com/hook-apps/hook-starter-claudecode` | Este starter (Caminho B) |
| `https://github.com/hook-apps/hook-starter-lovable` | Sibling Lovable (Caminho A enhanced) |

---

## 10. UAT — primeira corrida (recomendado)

Faz uma ronda completa pequena pra validar:

```bash
# 1. Clone via degit (mais rápido que browser pra teste)
npx degit hook-apps/hook-starter-claudecode test-prototype-pedro
cd test-prototype-pedro

# 2. Substitui slug
SLUG=test-prototype-pedro
grep -rl "__SLUG__" --exclude-dir=node_modules --exclude-dir=.git . \
  | xargs sed -i.bak "s/__SLUG__/$SLUG/g" && find . -name "*.bak" -delete
mv public/manifest.webmanifest.template public/manifest.webmanifest

# 3. Preenche business-rules.md mínimo
#    - slug, paywall: free, auth: email-only, sem persistence
$EDITOR business-rules.md

# 4. Instala + valida
bun install
bun run validate
# → deve passar TODOS (5 probes pass + 2 que dependem de preencher business-rules)

# 5. Build sanity
bun run build
# → dist/app.js gerado, ~161KB

# 6. Abre Claude Code
claude

# pergunta no chat: "what's in this directory's CLAUDE.md?"
# → se ele responder com 12 regras (forbidden imports etc), tá funcionando

# 7. Pede uma screen pequena:
# "build a Dashboard.tsx with 3 cards: stats, recent activity, settings link"
# → claude vai usar useHook + usePersistedState + try/catch tipado
# → vai criar src/screens/Dashboard.tsx

# 8. valida de novo
bun run validate

# 9. Cleanup
cd .. && rm -rf test-prototype-pedro
```

Se em qualquer passo alguma coisa parecer ambígua ou inesperada — **anota e me passa**. Os "achados" da sua UAT viram amendments no CLAUDE.md do starter, melhorando pro próximo produto.

---

**Próximo passo concreto:** roda a UAT (§10) hoje ou amanhã. Se passar limpo, no próximo produto novo de cliente você decide o caminho na hora (Lovable se exploração visual; Claude Code se ideia já clara).

Bão prototipar.
