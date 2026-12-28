import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const tokens = readFileSync(join(__dirname, '../src/styles/tokens.css'), 'utf8');

/** The `[data-reading-type] …` rule's declarations, by name. */
function declarations(selector: string) {
  const at = tokens.indexOf(`${selector} {`);
  if (at < 0) throw new Error(`No rule for ${selector}`);
  // The rule's own declarations, before any nested @media.
  const body = tokens.slice(at, tokens.indexOf('\n}', at)).split('@media')[0] ?? '';
  return Object.fromEntries(
    [...body.matchAll(/^\s+(--[\w-]+):\s*([^;]+);/gm)].map((m) => [m[1], m[2]]),
  );
}

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : path.endsWith('.tsx') ? [path] : [];
  });
}

describe('the public pages’ reading sizes (#1226)', () => {
  it('raise the body to 16px, secondary text to 14–15px and small labels to 13px', () => {
    const read = declarations('[data-reading-type]');
    expect(read['--text-read']).toBe('1rem');
    expect(read['--text-read-sm']).toBe('0.9375rem');
    expect(read['--text-xs']).toBe('0.875rem');
    expect(read['--text-sm']).toBe('0.9375rem');
    expect(read['--text-read-xs']).toBe('0.8125rem');
    expect(read['--text-read-2xs']).toBe('0.8125rem');
    // 17px from 640px.
    expect(tokens).toMatch(/@media \(min-width: 40rem\) \{\s+--text-read: 1\.0625rem;/);
  });

  it('keep the art inside the animations at its own sizes', () => {
    const art = declarations('[data-reading-type] [aria-hidden="true"]');
    expect(art['--text-read']).toBe('0.9375rem');
    expect(art['--text-xs']).toBe('0.75rem');
    expect(art['--text-sm']).toBe('0.875rem');
  });

  it('mark both public frames, the landing’s and the other public pages’', () => {
    const app = readFileSync(join(__dirname, '../src/App.tsx'), 'utf8');
    const layout = readFileSync(
      join(__dirname, '../src/components/public/public-layout.tsx'),
      'utf8',
    );
    expect(app).toContain('data-reading-type=""');
    expect(layout).toContain('data-reading-type=""');
  });

  it('size the public pages’ text with the tokens, not fixed sizes that would stay small', () => {
    const root = join(__dirname, '../src/components');
    const fixed = /text-\[0\.(9375|9|8125|6875|625)rem\]/;
    const offenders = [
      ...filesUnder(join(root, 'landing')),
      ...filesUnder(join(root, 'public')),
    ].filter((file) => fixed.test(readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
