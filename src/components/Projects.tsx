import { useMemo, useState } from 'react';
import { projects, tagList } from '../data/projects.ts';
import { profile, sections } from '../data/site.ts';
import { humanSize } from '../lib/format.ts';
import type { Project, ProjectTag } from '../types.ts';
import { IconStar } from './icons.tsx';
import { Chip, ExternalLink, LanguageBar, Prompt, Section, SectionHeading, Win } from './ui.tsx';

type Filter = ProjectTag | 'all';
type View = 'grid' | 'list';

function totalBytes(p: Project): number {
  return p.languages ? Object.values(p.languages).reduce((a, b) => a + b, 0) : 0;
}

/** The first link worth making the title point at. */
function primaryLink(p: Project) {
  const order = ['live', 'store', 'aur', 'invite', 'source'] as const;
  for (const kind of order) {
    const hit = p.links.find((l) => l.kind === kind);
    if (hit) return hit;
  }
  return undefined;
}

/* -------------------------------------------------------------------------- */

function Card({ project, featured }: { project: Project; featured?: boolean }) {
  return (
    <article className="win win-glow flex h-full flex-col">
      <div className="win-bar">
        <span aria-hidden className={featured ? 'text-green' : 'text-accent'}>
          ▪
        </span>
        <span className="truncate text-dim">{project.name}</span>
        <span className="ml-auto shrink-0 tabular-nums text-faint">{project.year}</span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h3
            className={`font-bold tracking-tight text-fg ${featured ? 'text-lg' : 'text-base'}`}
          >
            {project.name}
            {project.stars ? (
              <span className="ml-2 inline-flex items-center gap-1 align-middle text-xs font-normal text-yellow">
                <IconStar title="GitHub stars" />
                {project.stars}
              </span>
            ) : null}
          </h3>
          <p className="mt-1 text-sm text-accent">{project.tagline}</p>
        </div>

        <p className={`text-sm text-dim ${featured ? '' : 'line-clamp-4'}`}>{project.blurb}</p>

        {featured && project.highlights.length ? (
          <details className="group">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded border border-line bg-inset px-2 py-1 text-xs text-dim transition-colors hover:border-line-strong hover:text-fg">
              <span aria-hidden className="transition-transform group-open:rotate-90">
                ▸
              </span>
              cat README.md
            </summary>
            <ul className="mt-3 space-y-2 border-l border-line pl-4 text-sm text-dim">
              {project.highlights.map((h) => (
                <li key={h}>
                  <span aria-hidden className="mr-2 text-green">
                    ›
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          </details>
        ) : null}

        <ul className="flex flex-wrap gap-1.5">
          {project.stack.map((s) => (
            <li key={s}>
              <Chip>{s}</Chip>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-col gap-3 pt-1">
          {project.languages ? <LanguageBar languages={project.languages} /> : null}
          <div className="flex flex-wrap items-center gap-2">
            {project.links.map((l) => (
              <ExternalLink key={l.href} href={l.href} kind={l.kind}>
                {l.label}
              </ExternalLink>
            ))}
            {project.note ? (
              <span className="text-xs text-faint">{project.note}</span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */

function ListView({ items }: { items: Project[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[46rem] text-left text-[13px]">
        <caption className="sr-only">Projects, listed as files</caption>
        <thead>
          <tr className="text-faint">
            <th scope="col" className="py-1 pr-4 font-normal">
              permissions
            </th>
            <th scope="col" className="py-1 pr-4 font-normal">
              owner
            </th>
            <th scope="col" className="py-1 pr-4 text-right font-normal">
              size
            </th>
            <th scope="col" className="py-1 pr-4 font-normal">
              modified
            </th>
            <th scope="col" className="py-1 pr-4 font-normal">
              name
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => {
            const link = primaryLink(p);
            const runnable = p.links.some(
              (l) => l.kind === 'live' || l.kind === 'store' || l.kind === 'invite',
            );
            const bytes = totalBytes(p);
            return (
              <tr key={p.slug} className="align-baseline transition-colors hover:bg-inset">
                <td className="whitespace-nowrap py-1 pr-4 text-faint">
                  {runnable ? '-rwxr-xr-x' : '-rw-r--r--'}
                </td>
                <td className="whitespace-nowrap py-1 pr-4 text-faint">joey users</td>
                <td className="whitespace-nowrap py-1 pr-4 text-right tabular-nums text-dim">
                  {bytes ? humanSize(bytes) : '—'}
                </td>
                <td className="whitespace-nowrap py-1 pr-4 tabular-nums text-faint">
                  {p.mtime}
                </td>
                <td className="py-1 pr-4">
                  {link ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={`font-bold hover:underline ${
                        runnable ? 'text-green' : 'text-blue'
                      }`}
                    >
                      {p.name}
                      {runnable ? '*' : ''}
                    </a>
                  ) : (
                    <span className="font-bold text-dim">{p.name}</span>
                  )}
                  <span className="ml-3 text-faint">{p.tagline}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

export function Projects() {
  const section = sections.find((s) => s.id === 'projects')!;
  const [filter, setFilter] = useState<Filter>('all');
  const [view, setView] = useState<View>('grid');

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([['all', projects.length]]);
    for (const p of projects) {
      for (const t of p.tags) map.set(t, (map.get(t) ?? 0) + 1);
    }
    return map;
  }, []);

  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.tags.includes(filter))),
    [filter],
  );

  const showSplit = filter === 'all' && view === 'grid';
  const featured = visible.filter((p) => p.featured);
  const rest = visible.filter((p) => !p.featured);

  const cmd = `ls ${view === 'list' ? '-la ' : ''}~/projects${filter === 'all' ? '' : ` ${tagList.find((t) => t.id === filter)?.flag}`}`;

  return (
    <Section id="projects">
      <SectionHeading
        index={section.ws}
        title="projects"
        path={section.path}
        meta={`${visible.length} of ${projects.length} shown`}
      />

      <Win title={section.path} program="fish">
        <Prompt cwd="~" cmd={cmd} />

        {/* controls */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line pb-4">
          <div
            role="group"
            aria-label="Filter projects"
            className="flex flex-wrap items-center gap-1.5"
          >
            {tagList.map((t) => {
              const on = t.id === filter;
              const n = counts.get(t.id) ?? 0;
              if (n === 0) return null;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(t.id)}
                  className={`rounded border px-2 py-1 text-xs transition-colors ${
                    on
                      ? 'border-accent bg-accent/15 font-bold text-accent'
                      : 'border-line bg-inset text-dim hover:border-line-strong hover:text-fg'
                  }`}
                >
                  {t.flag}
                  <span className="ml-1.5 tabular-nums opacity-60">{n}</span>
                </button>
              );
            })}
          </div>

          <div role="group" aria-label="View mode" className="ml-auto flex items-center gap-1.5">
            {(
              [
                ['grid', 'ls'],
                ['list', 'ls -la'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() => setView(id)}
                className={`rounded border px-2 py-1 text-xs transition-colors ${
                  view === id
                    ? 'border-cyan bg-cyan/15 font-bold text-cyan'
                    : 'border-line bg-inset text-dim hover:border-line-strong hover:text-fg'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* body */}
        {view === 'list' ? (
          <div className="mt-5">
            <p className="mb-2 text-xs text-faint">total {visible.length}</p>
            <ListView items={visible} />
          </div>
        ) : showSplit ? (
          <>
            <p className="mt-6 text-xs text-faint">
              <span className="text-cyan">::</span> featured
            </p>
            <div className="mt-3 grid gap-5 lg:grid-cols-3">
              {featured.map((p) => (
                <Card key={p.slug} project={p} featured />
              ))}
            </div>

            <p className="mt-9 text-xs text-faint">
              <span className="text-cyan">::</span> everything else
            </p>
            <div className="mt-3 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {rest.map((p) => (
                <Card key={p.slug} project={p} />
              ))}
            </div>
          </>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((p) => (
              <Card key={p.slug} project={p} featured={p.featured ?? false} />
            ))}
          </div>
        )}

        <p className="mt-8 border-t border-line pt-4 text-xs text-faint">
          <span className="mr-1.5 text-faint">#</span>
          This is the curated set.{' '}
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer noopener"
            className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
          >
            github.com/{profile.githubUser}
          </a>{' '}
          has the rest — coursework, experiments, and things that did not work.
        </p>
      </Win>
    </Section>
  );
}
