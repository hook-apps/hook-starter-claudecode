#!/usr/bin/env bun
/**
 * starter:check — pre-flight CLI validating that the current dir descends
 * from `hook-starter-claudecode` AND ships starter-compliant code.
 *
 * Usage:
 *   bun run validate           # checks current dir
 *   bun run starter:check .    # explicit path
 *   bun run starter:check <some-other-dir>
 *
 * Probes (each one independent + unit-testable):
 *   - probeSentinel             — `HOOK-STARTER-CC-v1.0.0` in `AGENTS.md`,
 *                                 `CLAUDE.md`, OR last 50 commit messages
 *   - probeStarterVersion       — `.starter-version` present + non-empty
 *   - probeNoSupabaseDeps       — `package.json` has no `@supabase/*` deps
 *   - probeNoForbiddenImports   — src has no `@supabase`, `@stripe/stripe-js`,
 *                                 `@stripe/react-stripe-js` imports
 *   - probeBusinessRulesNonSkeleton — `business-rules.md` has no `<!-- TODO`
 *                                 OR `TODO:` markers AND
 *                                 `## App-specific overrides` non-empty
 *   - probeAppConfigPresent     — `app.config.json` OR `app.config.template.json`
 *                                 exists
 *   - probeSlugSubstituted      — no `__SLUG__` literal anywhere except in
 *                                 `app.config.template.json` (intentional
 *                                 placeholder pre-rename)
 *
 * Exit code: 0 if every non-warn probe passes; 1 otherwise.
 */

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

export const SENTINEL = 'HOOK-STARTER-CC-v1.0.0';

export type ProbeStatus = 'pass' | 'fail' | 'warn';

export type ProbeResult = {
  id: string;
  status: ProbeStatus;
  message: string;
  details?: Record<string, unknown>;
};

// ────────────────────────────────────────────────────────────────────────────
// Probes
// ────────────────────────────────────────────────────────────────────────────

export function probeSentinel(targetPath: string): ProbeResult {
  const where: string[] = [];

  for (const candidate of ['AGENTS.md', 'CLAUDE.md']) {
    const p = join(targetPath, candidate);
    if (existsSync(p)) {
      const txt = readFileSync(p, 'utf8');
      if (txt.includes(SENTINEL)) where.push(candidate);
    }
  }

  const gitDir = join(targetPath, '.git');
  if (existsSync(gitDir)) {
    const r = spawnSync('git', ['-C', targetPath, 'log', '-50', '--format=%B'], {
      encoding: 'utf8',
    });
    if (r.status === 0 && typeof r.stdout === 'string' && r.stdout.includes(SENTINEL)) {
      where.push('recent commit messages');
    }
  }

  if (where.length === 0) {
    return {
      id: 'sentinel',
      status: 'warn',
      message: `sentinel "${SENTINEL}" not found in AGENTS.md / CLAUDE.md / commit messages — fork lineage unverifiable`,
    };
  }
  return {
    id: 'sentinel',
    status: 'pass',
    message: `sentinel found in: ${where.join(', ')}`,
  };
}

export function probeStarterVersion(targetPath: string): ProbeResult {
  const p = join(targetPath, '.starter-version');
  if (!existsSync(p)) {
    return {
      id: 'starter-version',
      status: 'fail',
      message: '.starter-version missing — copy from hook-starter-claudecode (1.0.0)',
    };
  }
  const v = readFileSync(p, 'utf8').trim();
  if (!v) {
    return {
      id: 'starter-version',
      status: 'fail',
      message: '.starter-version is empty',
    };
  }
  return {
    id: 'starter-version',
    status: 'pass',
    message: `version ${v}`,
  };
}

export function probeNoSupabaseDeps(targetPath: string): ProbeResult {
  const p = join(targetPath, 'package.json');
  if (!existsSync(p)) {
    return {
      id: 'no-supabase-deps',
      status: 'fail',
      message: 'package.json missing',
    };
  }
  const pkg = JSON.parse(readFileSync(p, 'utf8'));
  const allDeps = {
    ...(pkg.dependencies ?? {}),
    ...(pkg.devDependencies ?? {}),
    ...(pkg.peerDependencies ?? {}),
  };
  const offenders = Object.keys(allDeps).filter((k) => k.startsWith('@supabase/'));
  if (offenders.length > 0) {
    return {
      id: 'no-supabase-deps',
      status: 'fail',
      message: `forbidden Supabase deps in package.json: ${offenders.join(', ')} — use @hook-sdk/sdk + @hook-sdk/template instead`,
    };
  }
  return { id: 'no-supabase-deps', status: 'pass', message: 'no Supabase deps' };
}

const FORBIDDEN_IMPORT_PATTERNS = [
  /from\s+['"]@supabase\//,
  /from\s+['"]@stripe\/stripe-js['"]/,
  /from\s+['"]@stripe\/react-stripe-js['"]/,
  /require\(['"]@supabase\//,
  /require\(['"]@stripe\/stripe-js['"]/,
];

function* walkSource(dir: string): Generator<string> {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walkSource(full);
    } else if (entry.isFile() && /\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      yield full;
    }
  }
}

export function probeNoForbiddenImports(targetPath: string): ProbeResult {
  const offenders: string[] = [];
  for (const file of walkSource(join(targetPath, 'src'))) {
    const txt = readFileSync(file, 'utf8');
    for (const pattern of FORBIDDEN_IMPORT_PATTERNS) {
      if (pattern.test(txt)) {
        offenders.push(`${file.replace(targetPath + '/', '')}: matched ${pattern.source}`);
        break;
      }
    }
  }
  if (offenders.length > 0) {
    return {
      id: 'no-forbidden-imports',
      status: 'fail',
      message: `forbidden imports detected:\n  - ${offenders.join('\n  - ')}`,
    };
  }
  return { id: 'no-forbidden-imports', status: 'pass', message: 'no forbidden imports in src/' };
}

export function probeBusinessRulesNonSkeleton(targetPath: string): ProbeResult {
  const p = join(targetPath, 'business-rules.md');
  if (!existsSync(p)) {
    return {
      id: 'business-rules-non-skeleton',
      status: 'fail',
      message: 'business-rules.md missing — copy from starter',
    };
  }
  const txt = readFileSync(p, 'utf8');
  const todoMatches = txt.match(/<!-- TODO|TODO:|`<your /g);
  const overridesIdx = txt.indexOf('## App-specific overrides');
  const overridesSection =
    overridesIdx >= 0 ? txt.slice(overridesIdx).replace(/^.*?\n/, '').trim() : '';
  const overridesEmpty = overridesSection.length < 50;

  if ((todoMatches?.length ?? 0) > 0) {
    return {
      id: 'business-rules-non-skeleton',
      status: 'fail',
      message: `business-rules.md still has ${todoMatches!.length} TODO markers — fill them before authoring code`,
    };
  }
  if (overridesEmpty) {
    return {
      id: 'business-rules-non-skeleton',
      status: 'fail',
      message: '`## App-specific overrides` section is empty (<50 chars) — fill with your product specifics',
    };
  }
  return { id: 'business-rules-non-skeleton', status: 'pass', message: 'business-rules.md filled' };
}

export function probeAppConfigPresent(targetPath: string): ProbeResult {
  const p = join(targetPath, 'app.config.json');
  if (!existsSync(p)) {
    return {
      id: 'app-config-present',
      status: 'fail',
      message: 'app.config.json missing — copy from starter',
    };
  }
  return { id: 'app-config-present', status: 'pass', message: 'app.config.json present' };
}

export function probeSlugSubstituted(targetPath: string): ProbeResult {
  const offenders: string[] = [];
  // (legacy: template-rename pattern dropped; app.config.json ships direct)
  for (const file of walkSource(join(targetPath, 'src'))) {
    const txt = readFileSync(file, 'utf8');
    if (txt.includes('__SLUG__')) {
      offenders.push(file.replace(targetPath + '/', ''));
    }
  }
  // Also scan top-level config files
  for (const candidate of [
    'vite.config.ts',
    'tailwind.config.ts',
    'package.json',
    'index.html',
    'app.config.json',
  ]) {
    const p = join(targetPath, candidate);
    if (existsSync(p)) {
      const txt = readFileSync(p, 'utf8');
      if (txt.includes('__SLUG__')) {
        offenders.push(candidate);
      }
    }
  }
  if (offenders.length > 0) {
    return {
      id: 'slug-substituted',
      status: 'fail',
      message: `__SLUG__ placeholders still present in:\n  - ${offenders.join('\n  - ')}\nReplace __SLUG__ with your product slug across all files.`,
    };
  }
  return { id: 'slug-substituted', status: 'pass', message: '__SLUG__ replaced everywhere' };
}

// ────────────────────────────────────────────────────────────────────────────
// Runner
// ────────────────────────────────────────────────────────────────────────────

export function runAllProbes(targetPath: string): ProbeResult[] {
  return [
    probeSentinel(targetPath),
    probeStarterVersion(targetPath),
    probeNoSupabaseDeps(targetPath),
    probeNoForbiddenImports(targetPath),
    probeBusinessRulesNonSkeleton(targetPath),
    probeAppConfigPresent(targetPath),
    probeSlugSubstituted(targetPath),
  ];
}

function main() {
  const target = process.argv[2] ?? '.';
  const resolved = target;
  if (!existsSync(resolved) || !statSync(resolved).isDirectory()) {
    console.error(`✘ starter:check — target not a directory: ${resolved}`);
    process.exit(2);
  }

  const results = runAllProbes(resolved);
  let fail = 0;
  let warn = 0;
  for (const r of results) {
    const icon = r.status === 'pass' ? '✓' : r.status === 'warn' ? '⚠' : '✗';
    console.log(`${icon} ${r.id}: ${r.message}`);
    if (r.status === 'fail') fail++;
    if (r.status === 'warn') warn++;
  }
  const pass = results.length - fail - warn;
  console.log(`\nPASS:${pass} WARN:${warn} FAIL:${fail}`);
  process.exit(fail > 0 ? 1 : 0);
}

if (import.meta.main) {
  main();
}
