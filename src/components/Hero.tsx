import { useMemo, type ReactNode } from 'react';
import { profile } from '../data/site.ts';
import type { ThemeId } from '../data/themes.ts';
import { useGithubStats, useTypewriter } from '../lib/hooks.ts';
import { IconDownload, IconGithub, IconLinkedin, IconMail } from './icons.tsx';
import { Prompt, Win } from './ui.tsx';

/* The neofetch Arch logo. Single-quoted lines so the backticks stay literal. */
const ARCH_LOGO = [
  '                   -`',
  '                  .o+`',
  '                 `ooo/',
  '                `+oooo:',
  '               `+oooooo:',
  '               -+oooooo+:',
  '             `/:-:++oooo+:',
  '            `/++++/+++++++:',
  '           `/++++++++++++++:',
  '          `/+++ooooooooooooo/`',
  '         ./ooosssso++osssssso+`',
  '        .oossssso-````/ossssss+`',
  '       -osssssso.      :ssssssso.',
  '      :osssssss/        osssso+++.',
  '     /ossssssss/        +ssssooo/-',
  '   `/ossssso+/:-        -:/+osssso+-',
  '  `+sso+:-`                 `.-/+oso:',
  ' `++:.                           `-/+/',
  ' .`                                 `/',
].join('\n');

const BOOT_LINES = [
  '[  OK  ] Started Denver, Colorado (America/Denver).',
  '[  OK  ] Reached target Full Stack Engineering.',
  '[  OK  ] Mounted /mnt/mechatronics (read-only, still useful).',
  '[  OK  ] Listening on inbound.socket — open to offers.',
];

/** First public commit: the GitHub account, 11 June 2016. */
const EPOCH = new Date('2016-06-11T00:00:00Z');

function uptime(): string {
  const now = new Date();
  let months =
    (now.getFullYear() - EPOCH.getFullYear()) * 12 + (now.getMonth() - EPOCH.getMonth());
  if (now.getDate() < EPOCH.getDate()) months -= 1;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  return `${years} years, ${rem} month${rem === 1 ? '' : 's'}`;
}

export function Hero({ theme }: { theme: ThemeId }) {
  const boot = useTypewriter(BOOT_LINES, 9, 60);
  const stats = useGithubStats();
  const up = useMemo(uptime, []);

  const facts: [string, ReactNode][] = [
    ['OS', 'Arch Linux x86_64'],
    ['Host', `${profile.location} (MST)`],
    ['Kernel', 'mechatronics-2019.5-msc'],
    ['Uptime', `${up} (since first commit)`],
    ['Packages', `${stats.publicRepos} (github), 2 (aur)`],
    ['Shell', 'bash · zsh'],
    ['WM', 'Hyprland (Omarchy)'],
    ['Terminal', 'alacritty · nvim'],
    ['Theme', <span className="text-accent">{theme}</span>],
    ['CPU', 'Python · FastAPI · PostgreSQL'],
    ['GPU', 'React · TypeScript · React Native'],
    ['Memory', 'LangChain · LangGraph · Ollama · RAG'],
    ['Disk', 'AUR packages · 1 Play Store title · 122 tests green'],
    [
      'Status',
      <span className="text-green">
        <span aria-hidden>● </span>open to work
      </span>,
    ],
  ];

  return (
    <section
      id="home"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pb-12 pt-20 sm:px-6 sm:pt-24"
    >
      <Win title={`${profile.handle}@${profile.host}: ~`} program="zsh">
        {/* boot */}
        <Prompt cmd="./boot.sh --quiet" />
        <div className="mt-2 space-y-0.5 text-xs sm:text-sm" aria-hidden={!boot.done}>
          {boot.visible.map((line, i) => (
            <p key={i} className="text-dim">
              <span className="text-green">{line.slice(0, 8)}</span>
              {line.slice(8)}
            </p>
          ))}
          {!boot.done ? <span className="caret" aria-hidden /> : null}
        </div>

        {/* identity */}
        <Prompt cwd="~" cmd="whoami --verbose" className="mt-7" />
        <div className="mt-4">
          <h1 className="text-[clamp(2.25rem,7.5vw,4.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
            <span className="text-fg">Joseph </span>
            <span className="glow text-accent">Vigil</span>
          </h1>
          <p className="mt-3 text-lg font-bold text-cyan sm:text-xl">
            {profile.title}
            <span className="ml-2 hidden text-faint sm:inline">// {profile.location}</span>
          </p>
          <p className="mt-4 max-w-2xl text-dim">{profile.tagline}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            <Cta href={profile.resume} icon={IconDownload} label="resume.pdf" primary download />
            <Cta href={profile.github} icon={IconGithub} label="github" />
            <Cta href={profile.linkedin} icon={IconLinkedin} label="linkedin" />
            <Cta href={`mailto:${profile.email}`} icon={IconMail} label="email" />
          </div>
        </div>

        {/* neofetch */}
        <Prompt cwd="~" cmd="neofetch" className="mt-10" />
        <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:gap-10">
          <pre
            aria-hidden
            className="hidden shrink-0 select-none font-bold text-[8px] leading-[1.1] text-accent sm:block sm:text-[10px] lg:text-[12px]"
            style={{ textShadow: '0 0 20px color-mix(in oklab, var(--t-accent) 45%, transparent)' }}
          >
            {ARCH_LOGO}
          </pre>

          <div className="min-w-0 flex-1">
            <p className="text-sm">
              <span className="font-bold text-green">{profile.handle}</span>
              <span className="text-faint">@</span>
              <span className="font-bold text-green">{profile.host}</span>
            </p>
            <p aria-hidden className="text-faint">
              ───────────────────
            </p>
            <dl className="mt-1 grid grid-cols-[minmax(4.5rem,auto)_1fr] gap-x-3 text-xs sm:text-sm">
              {facts.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="font-bold text-accent">{k}</dt>
                  <dd className="min-w-0 break-words text-dim">{v}</dd>
                </div>
              ))}
            </dl>

            <div aria-hidden className="mt-4 flex flex-col gap-1">
              <div className="flex">
                {['bg-fg', 'bg-red', 'bg-green', 'bg-yellow', 'bg-blue', 'bg-magenta', 'bg-cyan', 'bg-dim'].map(
                  (c) => (
                    <span key={c} className={`h-4 w-6 sm:w-8 ${c}`} />
                  ),
                )}
              </div>
              <div className="flex opacity-60">
                {['bg-faint', 'bg-red', 'bg-green', 'bg-yellow', 'bg-blue', 'bg-magenta', 'bg-cyan', 'bg-fg'].map(
                  (c) => (
                    <span key={c} className={`h-4 w-6 sm:w-8 ${c}`} />
                  ),
                )}
              </div>
            </div>
          </div>
        </div>

        {/* live prompt */}
        <div className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <Prompt cwd="~" caret />
          <span className="text-xs text-faint">
            press <kbd className="rounded border border-line px-1 text-accent">`</kbd> for a
            real terminal, or just scroll
          </span>
        </div>
      </Win>
    </section>
  );
}

function Cta({
  href,
  label,
  icon: Icon,
  primary,
  download,
}: {
  href: string;
  label: string;
  icon: (p: { className?: string }) => ReactNode;
  primary?: boolean;
  download?: boolean;
}) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      {...(download ? { download: '' } : {})}
      className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-all hover:-translate-y-0.5 ${
        primary
          ? 'border-accent bg-accent/15 font-bold text-accent hover:bg-accent/25'
          : 'border-line bg-inset text-dim hover:border-line-strong hover:text-fg'
      }`}
    >
      <Icon className="shrink-0 opacity-80" />
      {label}
    </a>
  );
}
