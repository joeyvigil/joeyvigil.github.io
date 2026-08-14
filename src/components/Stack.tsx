import { packageGroups, totalPackages } from '../data/skills.ts';
import { sections } from '../data/site.ts';
import { Prompt, Section, SectionHeading, Win } from './ui.tsx';

const explicitCount = packageGroups.reduce(
  (n, g) => n + g.packages.filter((p) => p.explicit).length,
  0,
);

export function Stack() {
  const section = sections.find((s) => s.id === 'stack')!;

  return (
    <Section id="stack">
      <SectionHeading
        index={section.ws}
        title="stack"
        path={section.path}
        meta={`${totalPackages} packages`}
      />

      <Win title={section.path} program="pacman">
        <Prompt cwd="~/stack" cmd="pacman -Q --groups" />

        <p className="mt-3 text-xs text-faint sm:text-sm">
          <span className="text-cyan">::</span> Synchronizing package databases...
          <span className="ml-2 text-green">{totalPackages} packages</span>,{' '}
          <span className="text-accent">{explicitCount} explicitly installed</span>
        </p>

        <div className="mt-6 gap-x-8 lg:columns-2">
          {packageGroups.map((group) => (
            <section key={group.repo} className="mb-7 break-inside-avoid">
              <h3 className="flex items-baseline gap-2 border-b border-line pb-1.5 text-sm">
                <span aria-hidden className="text-cyan">
                  ::
                </span>
                <span className="font-bold text-accent">{group.repo}</span>
                <span className="tabular-nums text-faint">({group.packages.length})</span>
                <span className="min-w-0 truncate text-xs text-faint">— {group.blurb}</span>
              </h3>

              <ul className="mt-2">
                {group.packages.map((pkg) => (
                  <li
                    key={pkg.name}
                    className="grid grid-cols-[0.75rem_minmax(0,auto)_1fr] items-baseline gap-x-2 rounded px-1 py-[3px] text-xs transition-colors hover:bg-inset sm:text-[13px]"
                  >
                    <span
                      aria-hidden
                      className={pkg.explicit ? 'text-green' : 'text-transparent'}
                    >
                      ●
                    </span>
                    <span className="whitespace-nowrap">
                      <span className="text-faint">{group.repo}/</span>
                      <span className={pkg.explicit ? 'font-bold text-fg' : 'text-dim'}>
                        {pkg.name}
                      </span>
                      {pkg.explicit ? <span className="sr-only"> (core skill)</span> : null}
                    </span>
                    <span className="min-w-0 truncate text-faint" title={pkg.desc}>
                      {pkg.desc}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="mt-2 border-t border-line pt-4 text-xs text-faint">
          <span className="mr-1.5 text-green" aria-hidden>
            ●
          </span>
          marks an explicitly installed package — the things I reach for first. The rest came
          along as dependencies, which is also how you learn them.
        </p>
      </Win>
    </Section>
  );
}
