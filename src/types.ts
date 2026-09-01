export type SectionId =
  | 'home'
  | 'about'
  | 'stack'
  | 'work'
  | 'projects'
  | 'edu'
  | 'contact';

export interface Section {
  id: SectionId;
  /** Waybar workspace number */
  ws: number;
  /** Short label in the workspace pill */
  label: string;
  /** Full path shown in the window title */
  path: string;
}

export interface Link {
  label: string;
  href: string;
  kind: 'live' | 'source' | 'aur' | 'store' | 'docs' | 'invite';
}

export interface Role {
  /** Stable fake short-sha; purely decorative git-log furniture. */
  hash: string;
  /** git decorations, e.g. "HEAD -> main" or "tag: v2021.10" */
  refs?: string[];
  company: string;
  title: string;
  location: string;
  period: string;
  /** ISO-ish, for <time> and ordering */
  date: string;
  summary: string;
  bullets: string[];
  stack: string[];
  /** Rendered below the fold behind a "show earlier history" toggle. */
  earlier?: boolean;
}

export type ProjectTag =
  | 'full-stack'
  | 'ai'
  | 'terminal'
  | 'desktop'
  | 'web'
  | 'games'
  | 'hardware';

export interface Project {
  slug: string;
  name: string;
  /** One line, shown everywhere. */
  tagline: string;
  /** A paragraph, shown on cards. */
  blurb: string;
  year: string;
  /** ls -la mtime column */
  mtime: string;
  tags: ProjectTag[];
  stack: string[];
  links: Link[];
  highlights: string[];
  /** Real GitHub byte counts, for the language bar. */
  languages?: Record<string, number>;
  stars?: number;
  featured?: boolean;
  /** Shown instead of links when there is no public repo. */
  note?: string;
}

export interface PackageEntry {
  name: string;
  desc: string;
  /** pacman -Qe: an explicitly installed package, i.e. a headline skill. */
  explicit?: boolean;
}

export interface PackageGroup {
  repo: string;
  blurb: string;
  packages: PackageEntry[];
}

export interface Unit {
  name: string;
  title: string;
  loaded: string;
  active: string;
  detail: string[];
  state: 'active' | 'exited';
}
