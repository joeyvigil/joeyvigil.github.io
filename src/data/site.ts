import type { Section } from '../types.ts';

export const profile = {
  name: 'Joseph Vigil',
  handle: 'joey',
  host: 'arch',
  title: 'Full Stack & AI Engineer',
  location: 'Denver, CO',
  timezone: 'America/Denver',
  email: 'joeygvigil@gmail.com',
  github: 'https://github.com/joeyvigil',
  githubUser: 'joeyvigil',
  linkedin: 'https://www.linkedin.com/in/joeyvigil',
  studio: 'https://squeakincgames.com/',
  resume: 'resume.pdf',
  /** Baked-in fallbacks; refreshed live from the GitHub API when it answers. */
  publicRepos: 90,
  followers: 13,
  tagline:
    'I build things that run in production — Python services, React front ends, LLM systems, and the occasional package on the AUR.',
} as const;

export const sections: Section[] = [
  { id: 'home', ws: 1, label: 'home', path: '~' },
  { id: 'about', ws: 2, label: 'about', path: '~/about.md' },
  { id: 'stack', ws: 3, label: 'stack', path: '~/stack' },
  { id: 'work', ws: 4, label: 'work', path: '~/work.git' },
  { id: 'projects', ws: 5, label: 'projects', path: '~/projects' },
  { id: 'edu', ws: 6, label: 'edu', path: '/etc/systemd/edu' },
  { id: 'contact', ws: 7, label: 'contact', path: '~/contact' },
];

/**
 * The `about` buffer. Written as lines so the nvim view can number them and the
 * terminal's `cat about.md` can print the same source.
 */
export const about: string[] = [
  '# whoami',
  '',
  'I came to software the long way around. My degrees are in **mechatronics',
  'engineering** — control systems, embedded firmware, CAD, the physics of',
  'things that move — and the habit that stuck from that work is caring',
  'whether the thing actually runs, not whether the demo looked good.',
  '',
  'These days that means full stack: **Python/FastAPI** services behind',
  '**React** front ends, Postgres underneath, Docker around it, and CI that',
  'runs the tests before anything ships. Most recently it means **LLM',
  'systems** — RAG pipelines over vector stores, agent graphs with LangGraph,',
  'local models with Ollama when the data should not leave the box.',
  '',
  '## how I work',
  '',
  'Terminal-first, on **Arch** — Hyprland, Neovim, and a tiling layout I have',
  'spent more time on than I will admit. That is not an aesthetic preference',
  'so much as a working one: the closer the tools are to the machine, the less',
  'there is between an idea and a thing you can run.',
  '',
  'I pair with AI the same way — Claude Code in a split pane, which has moved',
  'most of my day away from typing and toward architecture and judgement.',
  '',
  'What I keep coming back to is finishing things. Charmed runs in production',
  'on a $0 stack with 122 tests behind it. `omasettings` and `cfish` are on',
  'the AUR, with man pages, because a tool nobody can install is a tool nobody',
  'uses. A tower-defense game is on Google Play. The keyboard I type this on',
  'is one I printed and hand-wired.',
  '',
  '## right now',
  '',
  'Open to **full stack, backend, and AI/ML engineering** roles — Denver or',
  'remote. If you want the short version, it is in `resume.pdf`.',
];
