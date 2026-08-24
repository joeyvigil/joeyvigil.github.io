import { useEffect, useRef, useState } from 'react';
import { profile, sections } from '../data/site.ts';
import { themes, type ThemeId } from '../data/themes.ts';
import { useClock, useGithubStats } from '../lib/hooks.ts';
import type { SectionId } from '../types.ts';
import {
  IconArch,
  IconClock,
  IconGithub,
  IconPalette,
  IconScanlines,
  IconTerminal,
} from './icons.tsx';

interface Props {
  active: SectionId;
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
  crt: boolean;
  setCrt: (v: boolean) => void;
  onNavigate: (id: SectionId) => void;
  termOpen: boolean;
  onToggleTerminal: () => void;
}

/* Shape only — the skin is separate so a module can be lit without two
   competing background utilities landing in the same class list. */
const moduleBase =
  'flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors';
const moduleSkin = 'border-line bg-panel/80';

export function Waybar({
  active,
  theme,
  setTheme,
  crt,
  setCrt,
  onNavigate,
  termOpen,
  onToggleTerminal,
}: Props) {
  const clock = useClock();
  const stats = useGithubStats();
  const current = sections.find((s) => s.id === active) ?? sections[0]!;

  return (
    <header
      className="no-print fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md"
      style={{ animation: 'slide-down 500ms cubic-bezier(0.16,1,0.3,1)' }}
    >
      <div className="mx-auto flex h-11 max-w-[1600px] items-center gap-2 px-2 sm:px-3">
        {/* workspaces */}
        <nav aria-label="Sections" className="flex items-center gap-1">
          <a
            href="#home"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate('home');
            }}
            aria-label="Home"
            className="mr-1 hidden items-center gap-1.5 rounded-md border border-line bg-panel/80 px-2 py-1 text-xs text-accent transition-colors hover:border-accent sm:flex"
          >
            <IconArch />
            {profile.handle}@{profile.host}
          </a>
          {sections.map((s) => {
            const on = s.id === active;
            return (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={(e) => {
                  // Plain left-click scrolls precisely; modified clicks and
                  // middle-click keep their normal open-in-new-tab behaviour.
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigate(s.id);
                }}
                aria-current={on ? 'true' : undefined}
                title={s.label}
                className={`rounded-md px-2 py-1 text-xs tabular-nums transition-all ${
                  on
                    ? 'bg-accent/15 text-accent shadow-[inset_0_-2px_0_0_var(--t-accent)]'
                    : 'text-faint hover:bg-panel hover:text-dim'
                }`}
              >
                <span>{s.ws}</span>
                <span className={`ml-1 hidden lg:inline ${on ? '' : 'opacity-70'}`}>
                  {s.label}
                </span>
              </a>
            );
          })}
        </nav>

        {/* window title */}
        <div className="mx-auto hidden min-w-0 items-center gap-2 px-3 text-xs text-faint md:flex">
          <span className="truncate">
            <span className="text-dim">{current.path}</span>
            <span className="ml-2 opacity-60">— {profile.name}</span>
          </span>
        </div>

        {/* modules */}
        <div className="ml-auto flex items-center gap-1.5">
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer noopener"
            className={`${moduleBase} ${moduleSkin} hidden text-dim hover:border-line-strong hover:text-fg lg:flex`}
            title={`${stats.publicRepos} public repositories${stats.live ? ' (live from the GitHub API)' : ''}`}
          >
            <IconGithub className="text-green" />
            <span className="tabular-nums">{stats.publicRepos}</span>
            <span className="text-faint">repos</span>
          </a>

          <button
            type="button"
            onClick={() => setCrt(!crt)}
            aria-pressed={crt}
            title="Toggle the CRT scanline overlay"
            className={`${moduleBase} ${moduleSkin} hidden text-dim hover:border-line-strong hover:text-fg sm:flex`}
          >
            <IconScanlines className={crt ? 'text-yellow' : 'text-faint'} />
            crt
          </button>

          <ThemeMenu theme={theme} setTheme={setTheme} />

          <span className={`${moduleBase} ${moduleSkin} hidden text-dim tabular-nums sm:flex`} title={profile.location}>
            <IconClock className="text-magenta" />
            {clock}
          </span>

          {/* The console is a window on this desktop, so the module reads like
              a window button: lit while it is down. */}
          <button
            type="button"
            onClick={onToggleTerminal}
            aria-pressed={termOpen}
            className={`${moduleBase} ${
              termOpen
                ? 'border-accent bg-accent text-bg hover:bg-accent/90'
                : 'border-accent/40 bg-accent/10 text-accent hover:border-accent hover:bg-accent/20'
            }`}
            title={termOpen ? 'Close the terminal (esc)' : 'Open the terminal (`)'}
          >
            <IconTerminal />
            <span className="hidden sm:inline">term</span>
            <kbd
              className={`ml-0.5 hidden rounded border px-1 text-[10px] opacity-70 md:inline ${
                termOpen ? 'border-bg/40' : 'border-accent/30'
              }`}
            >
              `
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
}

/* -------------------------------------------------------------------------- */

function ThemeMenu({ theme, setTheme }: { theme: ThemeId; setTheme: (t: ThemeId) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        title="Change theme"
        className={`${moduleBase} ${moduleSkin} text-dim hover:border-line-strong hover:text-fg`}
      >
        <IconPalette className="text-cyan" />
        <span className="hidden md:inline">{theme}</span>
      </button>

      {open ? (
        <div
          role="menu"
          className="win absolute right-0 top-[calc(100%+8px)] z-50 w-64 overflow-hidden p-1"
          style={{ animation: 'fade-up 160ms ease-out' }}
        >
          <p className="px-2 py-1.5 text-[11px] text-faint">
            $ theme &lt;name&gt;
          </p>
          {themes.map((t) => {
            const on = t.id === theme;
            return (
              <button
                key={t.id}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                onClick={() => {
                  setTheme(t.id);
                  setOpen(false);
                }}
                className={`flex w-full items-baseline gap-2 rounded px-2 py-1.5 text-left text-xs transition-colors ${
                  on ? 'bg-accent/15 text-accent' : 'text-dim hover:bg-inset hover:text-fg'
                }`}
              >
                <span aria-hidden className={on ? '' : 'opacity-0'}>
                  ●
                </span>
                <span className="font-bold">{t.name}</span>
                <span className="ml-auto truncate text-[11px] text-faint">{t.note}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
