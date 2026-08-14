import { units } from '../data/education.ts';
import { sections } from '../data/site.ts';
import { Prompt, Section, SectionHeading, Win } from './ui.tsx';

export function Edu() {
  const section = sections.find((s) => s.id === 'edu')!;

  return (
    <Section id="edu">
      <SectionHeading
        index={section.ws}
        title="education"
        path={section.path}
        meta={`${units.length} units`}
      />

      <Win title={section.path} program="systemd">
        <Prompt cwd="~" cmd="systemctl status --user edu.target" />

        <div className="mt-5 space-y-6 text-[13px] sm:text-sm">
          {units.map((unit) => (
            <article key={unit.name}>
              <h3 className="flex flex-wrap items-baseline gap-x-2">
                <span aria-hidden className="text-green">
                  ●
                </span>
                <span className="font-bold text-fg">{unit.name}</span>
                <span className="text-faint">-</span>
                <span className="text-accent">{unit.title}</span>
              </h3>
              <dl className="mt-1 grid grid-cols-[minmax(3.5rem,auto)_1fr] gap-x-3 pl-5 text-xs sm:text-[13px]">
                <dt className="text-right text-faint">Loaded:</dt>
                <dd className="min-w-0 break-words text-dim">{unit.loaded}</dd>
                <dt className="text-right text-faint">Active:</dt>
                <dd className="min-w-0 break-words">
                  <span className="font-bold text-green">{unit.active.split(' since ')[0]}</span>
                  {unit.active.includes(' since ') ? (
                    <span className="text-dim"> since {unit.active.split(' since ')[1]}</span>
                  ) : null}
                </dd>
                {unit.detail.map((line, i) => (
                  <div key={line} className="contents">
                    <dt className="text-right text-faint">{i === 0 ? 'Docs:' : ''}</dt>
                    <dd className="min-w-0 break-words text-dim">{line}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </Win>
    </Section>
  );
}
