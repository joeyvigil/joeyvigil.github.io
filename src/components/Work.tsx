import { useState } from 'react';
import { roles } from '../data/experience.ts';
import { profile, sections } from '../data/site.ts';
import type { Role } from '../types.ts';
import { Chip, Prompt, Section, SectionHeading, Win } from './ui.tsx';

/** git's own decoration colours: HEAD cyan, remotes red, tags yellow. */
function refColor(ref: string): string {
  if (ref.startsWith('tag:')) return 'text-yellow';
  if (ref.startsWith('origin/')) return 'text-red';
  return 'text-cyan';
}

function Commit({ role, defaultOpen }: { role: Role; defaultOpen: boolean }) {
  return (
    <li className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 sm:gap-x-4">
      {/* graph gutter */}
      <div aria-hidden className="relative flex flex-col items-center">
        <span className="z-10 -mt-0.5 leading-none text-accent">*</span>
        <span className="mt-1 w-px flex-1 bg-line-strong" />
      </div>

      <article className="min-w-0 max-w-[76ch] pb-8">
        <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="text-yellow tabular-nums">{role.hash}</span>
          {role.refs?.length ? (
            <span className="text-faint">
              (
              {role.refs.map((ref, i) => (
                <span key={ref}>
                  {i > 0 ? <span className="text-faint">, </span> : null}
                  <span className={`font-bold ${refColor(ref)}`}>{ref}</span>
                </span>
              ))}
              )
            </span>
          ) : null}
          <span className="font-bold text-fg">{role.title}</span>
          <span className="text-faint">@</span>
          <span className="font-bold text-accent">{role.company}</span>
        </h3>

        <p className="mt-1 text-xs text-faint">
          <span className="inline-block w-14">Author:</span>
          {profile.name} &lt;{profile.email}&gt;
        </p>
        <p className="text-xs text-faint">
          <span className="inline-block w-14">Date:</span>
          <time dateTime={role.date}>{role.period}</time>
          <span className="mx-2 opacity-50">·</span>
          {role.location}
        </p>

        <p className="mt-3 text-dim">{role.summary}</p>

        {role.stack.length ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {role.stack.map((s) => (
              <li key={s}>
                <Chip>{s}</Chip>
              </li>
            ))}
          </ul>
        ) : null}

        {role.bullets.length ? (
          <details className="group mt-4" {...(defaultOpen ? { open: true } : {})}>
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded border border-line bg-inset px-2 py-1 text-xs text-dim transition-colors hover:border-line-strong hover:text-fg">
              <span aria-hidden className="transition-transform group-open:rotate-90">
                ▸
              </span>
              git show {role.hash}
            </summary>
            <ul className="mt-3 space-y-2 border-l border-line pl-4 text-sm text-dim">
              {role.bullets.map((b) => (
                <li key={b} className="relative">
                  <span aria-hidden className="mr-2 text-green">
                    +
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </article>
    </li>
  );
}

export function Work() {
  const section = sections.find((s) => s.id === 'work')!;
  const [showEarlier, setShowEarlier] = useState(false);

  const recent = roles.filter((r) => !r.earlier);
  const earlier = roles.filter((r) => r.earlier);

  return (
    <Section id="work">
      <SectionHeading
        index={section.ws}
        title="work"
        path={section.path}
        meta={`${roles.length} commits`}
      />

      <Win title={section.path} program="git">
        <Prompt cwd="~/work.git" cmd="git log --graph --decorate" />

        <ol className="mt-6">
          {recent.map((role, i) => (
            <Commit key={role.hash} role={role} defaultOpen={i < 2} />
          ))}

          {showEarlier
            ? earlier.map((role) => (
                <Commit key={role.hash} role={role} defaultOpen={false} />
              ))
            : null}
        </ol>

        {!showEarlier && earlier.length ? (
          <div className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 sm:gap-x-4">
            <span aria-hidden className="text-center text-faint">
              ⋮
            </span>
            <button
              type="button"
              onClick={() => setShowEarlier(true)}
              className="justify-self-start rounded border border-line bg-inset px-2 py-1 text-xs text-dim transition-colors hover:border-accent hover:text-accent"
            >
              ▸ git log --skip={recent.length} &nbsp;
              <span className="text-faint">
                ({earlier.length} earlier commit{earlier.length === 1 ? '' : 's'})
              </span>
            </button>
          </div>
        ) : null}
      </Win>
    </Section>
  );
}
