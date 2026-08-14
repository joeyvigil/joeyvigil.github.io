import { Fragment, type ReactNode } from 'react';
import { about, sections } from '../data/site.ts';
import { Section, SectionHeading, Win } from './ui.tsx';

/**
 * Renders a line of the about buffer the way an editor with markdown
 * highlighting would: the syntax characters stay visible but dimmed, and the
 * content between them is styled.
 */
function renderLine(line: string): ReactNode {
  const heading = /^(#{1,3})\s+(.*)$/.exec(line);
  if (heading) {
    const [, hashes, text] = heading as unknown as [string, string, string];
    return (
      <>
        <span className="text-faint">{hashes} </span>
        <span
          className={
            hashes.length === 1
              ? 'font-extrabold tracking-tight text-accent'
              : 'font-bold text-cyan'
          }
        >
          {text}
        </span>
      </>
    );
  }

  const parts: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;

  while ((m = re.exec(line)) !== null) {
    if (m.index > last) parts.push(<Fragment key={key++}>{line.slice(last, m.index)}</Fragment>);
    if (m[1] !== undefined) {
      parts.push(
        <Fragment key={key++}>
          <span className="text-faint">**</span>
          <span className="font-bold text-fg">{m[1]}</span>
          <span className="text-faint">**</span>
        </Fragment>,
      );
    } else if (m[2] !== undefined) {
      parts.push(
        <Fragment key={key++}>
          <span className="text-faint">`</span>
          <span className="text-green">{m[2]}</span>
          <span className="text-faint">`</span>
        </Fragment>,
      );
    }
    last = m.index + m[0].length;
  }
  if (last < line.length) parts.push(<Fragment key={key++}>{line.slice(last)}</Fragment>);
  return <span className="text-dim">{parts}</span>;
}

export function About() {
  const section = sections.find((s) => s.id === 'about')!;

  return (
    <Section id="about">
      <SectionHeading
        index={section.ws}
        title="about"
        path={section.path}
        meta={`${about.length} lines`}
      />

      <Win title={section.path} program="nvim" bare>
        {/* An editor does not soft-wrap, so the buffer scrolls sideways once
            there is room for it. Below `sm` that would hide the text, so the
            lines wrap instead. */}
        <div className="overflow-x-auto">
          <div className="py-4 text-[13px] leading-[1.75] sm:min-w-[34rem] sm:text-sm">
            {about.map((line, i) => (
              <div key={i} className="flex gap-4 px-4 hover:bg-inset/60 sm:px-5">
                <span
                  aria-hidden
                  className="w-8 shrink-0 select-none text-right tabular-nums text-faint/70"
                >
                  {i + 1}
                </span>
                <span className="min-w-0 whitespace-pre-wrap break-words">
                  {line === '' ? ' ' : renderLine(line)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* vim statusline */}
        <div className="flex flex-wrap items-center gap-px border-t border-line bg-inset text-[11px] font-bold">
          <span className="bg-accent px-3 py-1 text-bg">NORMAL</span>
          <span className="bg-line px-3 py-1 text-dim">about.md</span>
          <span className="hidden px-3 py-1 text-faint sm:inline">markdown</span>
          <span className="ml-auto hidden px-3 py-1 text-faint md:inline">utf-8 · unix</span>
          <span className="bg-line px-3 py-1 text-dim max-sm:ml-auto">100%</span>
          <span className="bg-accent px-3 py-1 tabular-nums text-bg">{about.length}:1</span>
        </div>
      </Win>
    </Section>
  );
}
