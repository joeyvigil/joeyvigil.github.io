import type { ReactNode } from 'react';
import { profile } from '../data/site.ts';
import { languageSlices } from '../lib/format.ts';
import { useReveal } from '../lib/hooks.ts';
import { IconExternal, LINK_ICON } from './icons.tsx';

/* -------------------------------------------------------------------------- *
 * Window chrome
 * -------------------------------------------------------------------------- */

interface WinProps {
  /** Path shown in the tab, e.g. `~/work.git` */
  title: string;
  /** Program shown on the right of the tab, e.g. `git`, `nvim`, `pacman` */
  program?: string;
  children: ReactNode;
  className?: string;
  /** Drop the padded body wrapper when the child wants the full pane. */
  bare?: boolean;
}

export function Win({ title, program, children, className = '', bare }: WinProps) {
  return (
    <div className={`win win-glow overflow-hidden ${className}`}>
      <div className="win-bar">
        <span aria-hidden className="text-accent">
          ▪
        </span>
        <span className="truncate text-dim">{title}</span>
        {program ? (
          <span className="ml-auto hidden shrink-0 text-faint sm:inline">{program}</span>
        ) : null}
      </div>
      {bare ? children : <div className="p-5 sm:p-6 lg:p-7">{children}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------------- *
 * Shell prompt
 * -------------------------------------------------------------------------- */

export function Prompt({
  cwd = '~',
  cmd,
  caret = false,
  className = '',
}: {
  cwd?: string;
  cmd?: string;
  caret?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 text-sm ${className}`}>
      <span className="whitespace-nowrap">
        <span className="text-green">
          {profile.handle}@{profile.host}
        </span>
        <span className="text-faint">:</span>
        <span className="text-blue">{cwd}</span>
      </span>
      <span className="text-accent">$</span>
      {cmd ? <span className="text-fg">{cmd}</span> : null}
      {caret ? <span className="caret" aria-hidden /> : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- *
 * Section heading — a rule with the section's coordinates in it
 * -------------------------------------------------------------------------- */

export function SectionHeading({
  index,
  title,
  path,
  meta,
}: {
  index: number;
  title: string;
  path: string;
  meta?: string;
}) {
  return (
    <header className="mb-5 flex items-center gap-3 text-sm">
      <span aria-hidden className="text-faint">
        ──
      </span>
      <span className="text-accent tabular-nums">{String(index).padStart(2, '0')}</span>
      <h2 className="text-base font-bold tracking-tight text-fg">{title}</h2>
      <span className="hidden text-faint sm:inline">{path}</span>
      <span aria-hidden className="h-px min-w-6 flex-1 bg-line" />
      {meta ? <span className="hidden shrink-0 text-faint md:inline">{meta}</span> : null}
    </header>
  );
}

/* -------------------------------------------------------------------------- *
 * A section wrapper that fades in the first time it is scrolled to
 * -------------------------------------------------------------------------- */

export function Section({
  id,
  children,
  className = '',
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useReveal<HTMLElement>();
  return (
    <section
      id={id}
      ref={ref}
      className={`reveal mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16 ${className}`}
    >
      {children}
    </section>
  );
}

/* -------------------------------------------------------------------------- *
 * Small parts
 * -------------------------------------------------------------------------- */

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded border border-line bg-inset px-1.5 py-0.5 text-xs text-dim transition-colors hover:border-line-strong hover:text-fg">
      {children}
    </span>
  );
}

export function ExternalLink({
  href,
  children,
  kind = 'live',
}: {
  href: string;
  children: ReactNode;
  kind?: keyof typeof LINK_ICON | string;
}) {
  const primary = kind === 'live' || kind === 'store' || kind === 'aur' || kind === 'invite';
  const Icon = LINK_ICON[kind as keyof typeof LINK_ICON] ?? IconExternal;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-xs transition-colors ${
        primary
          ? 'border-accent/40 bg-accent/10 text-accent hover:border-accent hover:bg-accent/20'
          : 'border-line bg-inset text-dim hover:border-line-strong hover:text-fg'
      }`}
    >
      <Icon className="shrink-0 opacity-80" />
      {children}
    </a>
  );
}

export function LanguageBar({ languages }: { languages: Record<string, number> }) {
  const slices = languageSlices(languages);
  if (slices.length === 0) return null;

  return (
    <div>
      <div
        className="flex h-1.5 w-full overflow-hidden rounded-full bg-inset"
        role="img"
        aria-label={`Language mix: ${slices
          .map((s) => `${s.name} ${s.pct.toFixed(0)}%`)
          .join(', ')}`}
      >
        {slices.map((s) => (
          <span
            key={s.name}
            style={{ width: `${s.pct}%`, backgroundColor: s.color }}
            className="h-full"
          />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-faint">
        {slices.slice(0, 4).map((s) => (
          <li key={s.name} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            {s.name} <span className="tabular-nums">{s.pct.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
