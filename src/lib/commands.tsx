import type { ReactNode } from 'react';
import { about, profile, sections } from '../data/site.ts';
import { projects } from '../data/projects.ts';
import { packageGroups } from '../data/skills.ts';
import { roles } from '../data/experience.ts';
import { themes, isThemeId, type ThemeId } from '../data/themes.ts';
import type { SectionId } from '../types.ts';

export interface CommandContext {
  navigate: (id: SectionId) => void;
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
  crt: boolean;
  setCrt: (v: boolean) => void;
  clear: () => void;
  close: () => void;
  history: readonly string[];
  cwd: string;
  setCwd: (cwd: string) => void;
}

export interface Command {
  name: string;
  usage: string;
  help: string;
  /** Hidden from `help` — easter eggs and aliases. */
  hidden?: boolean;
  complete?: (ctx: CommandContext) => string[];
  run: (args: string[], ctx: CommandContext) => ReactNode[] | void;
}

/* ------------------------------ output helpers ---------------------------- */

const dim = (s: string) => <span className="text-dim">{s}</span>;
const faint = (s: string) => <span className="text-faint">{s}</span>;
const err = (s: string) => <span className="text-red">{s}</span>;
const ok = (s: string) => <span className="text-green">{s}</span>;
const blank = () => <span> </span>;

function kv(key: string, value: ReactNode, width = 12): ReactNode {
  return (
    <span>
      <span className="text-accent">{key.padEnd(width)}</span>
      <span className="text-dim">{value}</span>
    </span>
  );
}

const sectionIds = sections.map((s) => s.id);

function openUrl(href: string) {
  window.open(href, '_blank', 'noopener,noreferrer');
}

/* -------------------------------------------------------------------------- */

export const commands: Command[] = [
  {
    name: 'help',
    usage: 'help',
    help: 'what you are reading',
    run: () => {
      const visible = commands.filter((c) => !c.hidden);
      return [
        dim('Available commands — Tab completes, ↑/↓ walks history.'),
        blank(),
        ...visible.map((c) => (
          <span>
            <span className="text-accent">{c.usage.padEnd(22)}</span>
            <span className="text-dim">{c.help}</span>
          </span>
        )),
        blank(),
        faint('There are a few more that are not on this list. Try the obvious ones.'),
      ];
    },
  },

  {
    name: 'ls',
    usage: 'ls [projects]',
    help: 'list sections, or every project',
    complete: () => ['projects'],
    run: (args) => {
      if (args[0]?.startsWith('proj')) {
        return [
          faint(`total ${projects.length}`),
          ...projects.map((p) => (
            <span>
              <span className="text-green">{p.name.padEnd(24)}</span>
              <span className="text-faint">{p.tagline}</span>
            </span>
          )),
        ];
      }
      return [
        faint(`total ${sections.length}`),
        ...sections.map((s) => (
          <span>
            <span className="text-blue">{`${s.label}/`.padEnd(14)}</span>
            <span className="text-faint">{s.path}</span>
          </span>
        )),
      ];
    },
  },

  {
    name: 'cd',
    usage: 'cd <section>',
    help: 'jump to a section',
    complete: () => [...sectionIds, '~', '..'],
    run: (args, ctx) => {
      const target = args[0]?.replace(/^~?\/*/, '').replace(/\/$/, '') ?? '';
      if (target === '' || target === '~' || target === '..') {
        ctx.navigate('home');
        ctx.setCwd('~');
        return;
      }
      const match = sections.find((s) => s.id === target || s.label === target);
      if (!match) return [err(`cd: no such section: ${args[0]}`)];
      ctx.navigate(match.id);
      ctx.setCwd(match.path);
      return [faint(`→ ${match.path}`)];
    },
  },

  {
    name: 'cat',
    usage: 'cat <file>',
    help: 'print about.md, contact.txt, or a project README',
    complete: () => ['about.md', 'contact.txt', ...projects.map((p) => `${p.slug}/README.md`)],
    run: (args) => {
      const file = args[0] ?? '';
      if (file.startsWith('about')) return about.map((l) => (l ? dim(l) : blank()));
      if (file.startsWith('contact')) {
        return [
          kv('email', profile.email),
          kv('github', 'github.com/joeyvigil'),
          kv('linkedin', 'linkedin.com/in/joeyvigil'),
          kv('studio', 'squeakincgames.com'),
          kv('resume', profile.resume),
        ];
      }
      const slug = file.split('/')[0] ?? '';
      const project = projects.find((p) => p.slug === slug || p.name === slug);
      if (project) {
        return [
          <span className="font-bold text-accent"># {project.name}</span>,
          dim(project.tagline),
          blank(),
          dim(project.blurb),
          blank(),
          ...project.highlights.map((h) => (
            <span>
              <span className="text-green">- </span>
              <span className="text-dim">{h}</span>
            </span>
          )),
        ];
      }
      return [err(`cat: ${file || '<file>'}: No such file or directory`)];
    },
  },

  {
    name: 'projects',
    usage: 'projects',
    help: 'go to the project list',
    run: (_a, ctx) => {
      ctx.navigate('projects');
      return [faint(`${projects.length} curated · ${profile.publicRepos} public on GitHub`)];
    },
  },

  {
    name: 'open',
    usage: 'open <project>',
    help: 'open a project in a new tab',
    complete: () => projects.map((p) => p.slug),
    run: (args) => {
      const slug = args[0] ?? '';
      const project = projects.find((p) => p.slug === slug || p.name === slug);
      if (!project) return [err(`open: unknown project: ${slug || '<project>'}`)];
      const link =
        project.links.find((l) => l.kind === 'live') ??
        project.links.find((l) => l.kind === 'store') ??
        project.links[0];
      if (!link) return [err(`open: ${project.name} has no public link (${project.note ?? ''})`)];
      openUrl(link.href);
      return [ok(`opening ${link.href}`)];
    },
  },

  {
    name: 'work',
    usage: 'work',
    help: 'the git log of where I have worked',
    run: (_a, ctx) => {
      ctx.navigate('work');
      return roles
        .slice(0, 4)
        .map((r) => (
          <span>
            <span className="text-yellow">{r.hash} </span>
            <span className="text-fg">{r.title}</span>
            <span className="text-faint"> @ </span>
            <span className="text-accent">{r.company}</span>
            <span className="text-faint"> · {r.period}</span>
          </span>
        ));
    },
  },

  {
    name: 'skills',
    usage: 'skills',
    help: 'the package list',
    run: (_a, ctx) => {
      ctx.navigate('stack');
      return packageGroups.map((g) => (
        <span>
          <span className="text-cyan">:: </span>
          <span className="text-accent">{g.repo.padEnd(10)}</span>
          <span className="text-faint">
            {g.packages
              .filter((p) => p.explicit)
              .map((p) => p.name)
              .join(' ') || g.packages.map((p) => p.name).join(' ')}
          </span>
        </span>
      ));
    },
  },

  {
    name: 'about',
    usage: 'about',
    help: 'the long version',
    run: (_a, ctx) => {
      ctx.navigate('about');
      return [dim(profile.tagline)];
    },
  },

  {
    name: 'contact',
    usage: 'contact',
    help: 'how to reach me',
    run: (_a, ctx) => {
      ctx.navigate('contact');
      return [kv('email', profile.email), faint('...or use any of the links down there.')];
    },
  },

  {
    name: 'resume',
    usage: 'resume',
    help: 'download the PDF',
    run: () => {
      openUrl(profile.resume);
      return [ok(`fetching ${profile.resume} ...`)];
    },
  },

  {
    name: 'github',
    usage: 'github',
    help: 'open the GitHub profile',
    run: () => {
      openUrl(profile.github);
      return [ok('opening github.com/joeyvigil')];
    },
  },

  {
    name: 'linkedin',
    usage: 'linkedin',
    help: 'open LinkedIn',
    run: () => {
      openUrl(profile.linkedin);
      return [ok('opening linkedin.com/in/joeyvigil')];
    },
  },

  {
    name: 'theme',
    usage: 'theme [name]',
    help: 'change the colour scheme',
    complete: () => ['list', ...themes.map((t) => t.id)],
    run: (args, ctx) => {
      const name = args[0];
      if (!name || name === 'list') {
        return [
          dim('Available themes:'),
          ...themes.map((t) => (
            <span>
              <span className={t.id === ctx.theme ? 'text-green' : 'text-faint'}>
                {t.id === ctx.theme ? '● ' : '  '}
              </span>
              <span className={t.id === ctx.theme ? 'text-accent' : 'text-dim'}>
                {t.id.padEnd(14)}
              </span>
              <span className="text-faint">{t.note}</span>
            </span>
          )),
        ];
      }
      if (!isThemeId(name)) return [err(`theme: unknown theme '${name}' — try 'theme list'`)];
      ctx.setTheme(name);
      return [ok(`theme set to ${name}`)];
    },
  },

  {
    name: 'crt',
    usage: 'crt [on|off]',
    help: 'toggle the scanline overlay',
    complete: () => ['on', 'off'],
    run: (args, ctx) => {
      const next = args[0] === 'on' ? true : args[0] === 'off' ? false : !ctx.crt;
      ctx.setCrt(next);
      return [ok(`scanlines ${next ? 'on' : 'off'}`)];
    },
  },

  {
    name: 'neofetch',
    usage: 'neofetch',
    help: 'the system summary',
    run: () => [
      <span>
        <span className="text-green">
          {profile.handle}@{profile.host}
        </span>
      </span>,
      faint('─────────────────'),
      kv('OS', 'Arch Linux x86_64'),
      kv('Host', profile.location),
      kv('Role', profile.title),
      kv('Shell', 'bash · zsh'),
      kv('WM', 'Hyprland (Omarchy)'),
      kv('Editor', 'nvim'),
      kv('Repos', '84 public'),
      kv('Status', 'open to work'),
    ],
  },

  {
    name: 'whoami',
    usage: 'whoami',
    help: 'guess',
    run: () => [dim(profile.handle)],
  },

  {
    name: 'pwd',
    usage: 'pwd',
    help: 'print working directory',
    run: (_a, ctx) => [dim(ctx.cwd.replace('~', '/home/joey'))],
  },

  {
    name: 'date',
    usage: 'date',
    help: 'the time in Denver',
    run: () => [
      dim(
        new Intl.DateTimeFormat('en-US', {
          timeZone: profile.timezone,
          dateStyle: 'full',
          timeStyle: 'long',
        }).format(new Date()),
      ),
    ],
  },

  {
    name: 'uname',
    usage: 'uname [-a]',
    help: 'system information',
    run: (args) =>
      args[0] === '-a'
        ? [dim('Linux arch 6.17.1-arch1-1 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux')]
        : [dim('Linux')],
  },

  {
    name: 'echo',
    usage: 'echo <text>',
    help: 'say it back',
    run: (args) => [dim(args.join(' '))],
  },

  {
    name: 'history',
    usage: 'history',
    help: 'what you have typed',
    run: (_a, ctx) =>
      ctx.history.length
        ? ctx.history.map((h, i) => (
            <span>
              <span className="text-faint">{String(i + 1).padStart(4)} </span>
              <span className="text-dim">{h}</span>
            </span>
          ))
        : [faint('(nothing yet)')],
  },

  {
    name: 'clear',
    usage: 'clear',
    help: 'wipe the scrollback',
    run: (_a, ctx) => {
      ctx.clear();
    },
  },

  {
    name: 'exit',
    usage: 'exit',
    help: 'close the terminal',
    run: (_a, ctx) => {
      ctx.close();
    },
  },

  /* ------------------------------ easter eggs ----------------------------- */

  {
    name: 'sudo',
    usage: 'sudo',
    help: '',
    hidden: true,
    run: (args) => [
      err(`[sudo] password for guest: `),
      dim('Sorry, user guest is not in the sudoers file.'),
      faint(
        args.length ? `This incident (${args.join(' ')}) has been reported.` : 'This incident has been reported.',
      ),
    ],
  },
  {
    name: 'rm',
    usage: 'rm',
    help: '',
    hidden: true,
    run: (args) =>
      args.join(' ').includes('-rf')
        ? [
            err('rm: it is dangerous to operate recursively on the portfolio'),
            faint('rm: use --no-preserve-root to override this failsafe (please do not)'),
          ]
        : [err('rm: missing operand')],
  },
  {
    name: 'pacman',
    usage: 'pacman',
    help: '',
    hidden: true,
    run: (args) =>
      args[0]?.startsWith('-S')
        ? [
            <span className="text-cyan">:: Synchronizing package databases...</span>,
            dim(' core is up to date'),
            dim(' extra is up to date'),
            ok(' there is nothing to do'),
          ]
        : [faint('usage: pacman <operation> [...]')],
  },
  { name: 'yay', usage: 'yay', help: '', hidden: true, run: () => [ok(':: yay')] },
  {
    name: 'vim',
    usage: 'vim',
    help: '',
    hidden: true,
    run: () => [
      dim('E1: This is a website. There is no vim here.'),
      faint("(you can leave whenever you like — try `exit`, or press Esc)"),
    ],
  },
  {
    name: 'nvim',
    usage: 'nvim',
    help: '',
    hidden: true,
    run: () => [dim('Already running. Check ~/about.md.')],
  },
  {
    name: 'emacs',
    usage: 'emacs',
    help: '',
    hidden: true,
    run: () => [faint('bash: emacs: command not found')],
  },
  {
    name: 'sl',
    usage: 'sl',
    help: '',
    hidden: true,
    run: () => [
      faint('                 (@@) (  ) (@)  ( )  @@    ()    @     O     @'),
      faint('            (   )'),
      faint('        (@@@@)'),
      faint('     (    )'),
      ok('   ====        ________                ___________'),
      ok(' _D _|  |_______/        \\__I_I_____===__|_________|'),
      dim('You typed it wrong. Enjoy the train.'),
    ],
  },
  {
    name: 'coffee',
    usage: 'coffee',
    help: '',
    hidden: true,
    run: () => [err('HTTP 418 I’m a teapot'), faint('Try again after 10:00 MST.')],
  },
  {
    name: 'hire',
    usage: 'hire',
    help: '',
    hidden: true,
    run: (_a, ctx) => {
      ctx.navigate('contact');
      return [ok('Excellent choice.'), kv('email', profile.email)];
    },
  },
];

/* ------------------------------- aliases ---------------------------------- */

/**
 * Aliases expand to a full command line, so `edu` can become `cd edu`. An alias
 * only fires when it is the first word; any arguments the user typed are kept.
 */
const ALIASES: Record<string, string> = {
  '?': 'help',
  man: 'help',
  ll: 'ls',
  la: 'ls',
  stack: 'skills',
  experience: 'work',
  jobs: 'work',
  education: 'cd edu',
  edu: 'cd edu',
  home: 'cd home',
  cv: 'resume',
  quit: 'exit',
  q: 'exit',
  ':q': 'exit',
  ':wq': 'exit',
  logout: 'exit',
  fastfetch: 'neofetch',
  fetch: 'neofetch',
  cls: 'clear',
};

/** Commands `help` will list — used for the count in the footer. */
export const visibleCommandCount = commands.filter((c) => !c.hidden).length;

export function resolve(input: string): { command?: Command; args: string[]; name: string } {
  const parts = input.trim().split(/\s+/).filter(Boolean);
  const head = parts[0] ?? '';
  const expanded = ALIASES[head];

  const line = expanded ? [...expanded.split(/\s+/), ...parts.slice(1)] : parts;
  const name = line[0] ?? '';
  const args = line.slice(1);

  const command = commands.find((c) => c.name === name);
  return command ? { command, args, name } : { args, name };
}

/** Tab completion: command names first, then a command's own suggestions. */
export function completions(input: string, ctx: CommandContext): string[] {
  const parts = input.split(/\s+/);
  if (parts.length <= 1) {
    const prefix = parts[0] ?? '';
    return [...commands.filter((c) => !c.hidden).map((c) => c.name), ...Object.keys(ALIASES)]
      .filter((n) => n.startsWith(prefix) && n !== prefix)
      .sort();
  }
  const { command } = resolve(parts[0] ?? '');
  if (!command?.complete) return [];
  const prefix = parts[parts.length - 1] ?? '';
  return command.complete(ctx).filter((c) => c.startsWith(prefix));
}
