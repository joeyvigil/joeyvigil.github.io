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
  QML: '#44a51c',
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
 * Very small inline-markdown tokenizer for the about buffer: `**bold**` and
 * `` `code` ``. Deliberately not a full parser — the source is hand-authored,
 * so anything more would be weight without a use.
 *
 * The buffer is stored hard-wrapped, one array entry per screen line, so a span
 * can open on one line and close on the next. Tokenizing a line in isolation
 * would miss those, which is why this takes the whole buffer and carries the
 * open span across the break. `open`/`close` say whether this line holds the
 * delimiter, so a view that shows the markup knows where to draw it.
 */
export type Chunk =
  | { t: 'text'; v: string }
  | { t: 'bold' | 'code'; v: string; open: boolean; close: boolean };

const DELIM = { bold: '**', code: '`' } as const;

export function inlineChunks(lines: string[]): Chunk[][] {
  let span: 'bold' | 'code' | null = null;

  return lines.map((line) => {
    const chunks: Chunk[] = [];
    let i = 0;

    while (i < line.length) {
      let open = false;

      // Not already inside a span? Find the next opener, or stop — the rest of
      // the line is plain text.
      if (!span) {
        const bold = line.indexOf(DELIM.bold, i);
        const code = line.indexOf(DELIM.code, i);
        const next = bold === -1 ? code : code === -1 ? bold : Math.min(bold, code);
        if (next === -1) break;

        if (next > i) chunks.push({ t: 'text', v: line.slice(i, next) });
        span = next === bold ? 'bold' : 'code';
        i = next + DELIM[span].length;
        open = true;
      }

      // Run to the closing delimiter, or to the end of the line and on into
      // the next one.
      const end = line.indexOf(DELIM[span], i);
      chunks.push({
        t: span,
        v: line.slice(i, end === -1 ? line.length : end),
        open,
        close: end !== -1,
      });
      if (end === -1) {
        i = line.length;
      } else {
        i = end + DELIM[span].length;
        span = null;
      }
    }

    if (i < line.length) chunks.push({ t: 'text', v: line.slice(i) });
    return chunks;
  });
}
