import { profile } from '../data/site.ts';
import { visibleCommandCount } from '../lib/commands.tsx';
import { Prompt } from './ui.tsx';

export function Footer({ onOpenTerminal }: { onOpenTerminal: () => void }) {
  return (
    <footer className="no-print mx-auto w-full max-w-6xl px-4 pb-16 pt-4 sm:px-6">
      <div className="border-t border-line pt-8 text-xs">
        <Prompt cwd="~" cmd="cat /etc/portfolio-release" />

        <dl className="mt-3 space-y-0.5 text-faint">
          <Row k="NAME" v={`"${profile.name}"`} />
          <Row k="PRETTY_NAME" v={`"${profile.title} — ${profile.location}"`} />
          <Row k="BUILT_WITH" v='"React 19 · TypeScript · Vite · Tailwind CSS v4"' />
          <Row k="FONT" v='"JetBrains Mono"' />
          <Row k="TRACKERS" v="0" />
          <Row k="COOKIES" v="0" />
          <Row k="SHELL_COMMANDS" v={String(visibleCommandCount)} />
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-faint">
          <span>© {new Date().getFullYear()} Joseph Vigil</span>
          <span aria-hidden className="opacity-40">
            ·
          </span>
          <button
            type="button"
            onClick={onOpenTerminal}
            className="text-dim underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            open the terminal
          </button>
          <span aria-hidden className="opacity-40">
            ·
          </span>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer noopener"
            className="text-dim underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            github
          </a>
          <span className="ml-auto text-faint">
            I use Arch,{' '}
            <span className="text-accent" title="it was inevitable">
              btw
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-wrap">
      <dt className="text-dim">{k}</dt>
      <dd className="ml-0">
        <span className="text-faint">=</span>
        <span className="text-green">{v}</span>
      </dd>
    </div>
  );
}
