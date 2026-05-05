import { describe, expect, test, beforeEach } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  SENTINEL,
  probeSentinel,
  probeStarterVersion,
  probeNoSupabaseDeps,
  probeNoForbiddenImports,
  probeBusinessRulesNonSkeleton,
  probeAppConfigPresent,
  probeSlugSubstituted,
} from './starter-check';

let tmp: string;

beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), 'starter-check-'));
});

function cleanup() {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
}

describe('probeSentinel', () => {
  test('passes when sentinel present in AGENTS.md', () => {
    writeFileSync(join(tmp, 'AGENTS.md'), `<!-- ${SENTINEL} -->\n`);
    expect(probeSentinel(tmp).status).toBe('pass');
    cleanup();
  });
  test('warns when sentinel missing everywhere', () => {
    writeFileSync(join(tmp, 'AGENTS.md'), 'no sentinel\n');
    expect(probeSentinel(tmp).status).toBe('warn');
    cleanup();
  });
});

describe('probeStarterVersion', () => {
  test('passes when .starter-version present', () => {
    writeFileSync(join(tmp, '.starter-version'), '1.0.0\n');
    expect(probeStarterVersion(tmp).status).toBe('pass');
    cleanup();
  });
  test('fails when missing', () => {
    expect(probeStarterVersion(tmp).status).toBe('fail');
    cleanup();
  });
});

describe('probeNoSupabaseDeps', () => {
  test('passes with clean deps', () => {
    writeFileSync(
      join(tmp, 'package.json'),
      JSON.stringify({ dependencies: { '@hook-sdk/sdk': '*' } })
    );
    expect(probeNoSupabaseDeps(tmp).status).toBe('pass');
    cleanup();
  });
  test('fails with @supabase dep', () => {
    writeFileSync(
      join(tmp, 'package.json'),
      JSON.stringify({ dependencies: { '@supabase/supabase-js': '*' } })
    );
    expect(probeNoSupabaseDeps(tmp).status).toBe('fail');
    cleanup();
  });
});

describe('probeNoForbiddenImports', () => {
  test('passes with hook-sdk imports', () => {
    mkdirSync(join(tmp, 'src'));
    writeFileSync(join(tmp, 'src', 'a.tsx'), `import { useAuth } from '@hook-sdk/template';\n`);
    expect(probeNoForbiddenImports(tmp).status).toBe('pass');
    cleanup();
  });
  test('fails with supabase import', () => {
    mkdirSync(join(tmp, 'src'));
    writeFileSync(
      join(tmp, 'src', 'a.tsx'),
      `import { supabase } from '@supabase/supabase-js';\n`
    );
    expect(probeNoForbiddenImports(tmp).status).toBe('fail');
    cleanup();
  });
  test('fails with stripe-js import', () => {
    mkdirSync(join(tmp, 'src'));
    writeFileSync(
      join(tmp, 'src', 'a.tsx'),
      `import { Stripe } from '@stripe/stripe-js';\n`
    );
    expect(probeNoForbiddenImports(tmp).status).toBe('fail');
    cleanup();
  });
});

describe('probeBusinessRulesNonSkeleton', () => {
  test('passes when filled', () => {
    writeFileSync(
      join(tmp, 'business-rules.md'),
      '# Rules\n\n## App-specific overrides\n\nReal content here. Lots of it. ' + 'x'.repeat(60)
    );
    expect(probeBusinessRulesNonSkeleton(tmp).status).toBe('pass');
    cleanup();
  });
  test('fails on TODO markers', () => {
    writeFileSync(
      join(tmp, 'business-rules.md'),
      '# Rules\n\n<!-- TODO: fill this -->\n\n## App-specific overrides\n\nfilled content x' + 'x'.repeat(60)
    );
    expect(probeBusinessRulesNonSkeleton(tmp).status).toBe('fail');
    cleanup();
  });
  test('fails when overrides section empty', () => {
    writeFileSync(
      join(tmp, 'business-rules.md'),
      '# Rules\n\n## App-specific overrides\n\n'
    );
    expect(probeBusinessRulesNonSkeleton(tmp).status).toBe('fail');
    cleanup();
  });
});

describe('probeAppConfigPresent', () => {
  test('passes with app.config.json', () => {
    writeFileSync(join(tmp, 'app.config.json'), '{}');
    expect(probeAppConfigPresent(tmp).status).toBe('pass');
    cleanup();
  });
  test('fails when missing', () => {
    expect(probeAppConfigPresent(tmp).status).toBe('fail');
    cleanup();
  });
});

describe('probeSlugSubstituted', () => {
  test('passes with no __SLUG__ in source', () => {
    mkdirSync(join(tmp, 'src'));
    writeFileSync(join(tmp, 'src', 'a.tsx'), `const slug = 'real-slug';\n`);
    expect(probeSlugSubstituted(tmp).status).toBe('pass');
    cleanup();
  });
  test('fails when __SLUG__ remains in src', () => {
    mkdirSync(join(tmp, 'src'));
    writeFileSync(join(tmp, 'src', 'a.tsx'), `const slug = '__SLUG__';\n`);
    expect(probeSlugSubstituted(tmp).status).toBe('fail');
    cleanup();
  });
  test('fails when __SLUG__ in vite.config.ts', () => {
    writeFileSync(join(tmp, 'vite.config.ts'), `const x = '__SLUG__';\n`);
    expect(probeSlugSubstituted(tmp).status).toBe('fail');
    cleanup();
  });
});
