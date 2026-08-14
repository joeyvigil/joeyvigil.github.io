/** GitHub Linguist colours, for the language bars. */
const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#4b8bc8',
  // Linguist's C (#555) and Dockerfile (#384d54) vanish on a dark ground, so
  // both are lifted just far enough to read while staying recognisable.
  C: '#9aa5b0',
  'C++': '#f34b7d',
  Java: '#b07219',
  Shell: '#89e051',
  CSS: '#8b5cd6',
  HTML: '#e34c26',
  Makefile: '#5d9c2c',
  Roff: '#ecdebe',
  Dockerfile: '#5b8494',
  Mako: '#7e858d',
  Processing: '#0096d8',
  GDScript: '#355570',
};

export function languageColor(name: string): string {
  return LANGUAGE_COLORS[name] ?? '#8b949e';
}

export interface LanguageSlice {
  name: string;
  bytes: number;
  pct: number;
  color: string;
}

export function languageSlices(languages: Record<string, number>): LanguageSlice[] {
  const total = Object.values(languages).reduce((a, b) => a + b, 0);
  if (total === 0) return [];
  return Object.entries(languages)
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({
      name,
      bytes,
      pct: (bytes / total) * 100,
      color: languageColor(name),
    }));
}

/** ls -lh style size column. */
export function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}K`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}M`;
}

/**
 * Very small inline-markdown renderer for the about buffer: `**bold**`,
 * `` `code` ``, and headings. Deliberately not a full parser — the source is
 * hand-authored, so anything more would be weight without a use.
 */
export type Chunk =
  | { t: 'text'; v: string }
  | { t: 'bold'; v: string }
  | { t: 'code'; v: string };

export function inlineChunks(line: string): Chunk[] {
  const chunks: Chunk[] = [];
  const re = /\*\*([^*]+)\*\*|`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(line)) !== null) {
    if (m.index > last) chunks.push({ t: 'text', v: line.slice(last, m.index) });
    if (m[1] !== undefined) chunks.push({ t: 'bold', v: m[1] });
    else if (m[2] !== undefined) chunks.push({ t: 'code', v: m[2] });
    last = m.index + m[0].length;
  }
  if (last < line.length) chunks.push({ t: 'text', v: line.slice(last) });
  return chunks;
}
