import { Fragment, type ReactNode } from 'react';
import { about, sections } from '../data/site.ts';
import { inlineChunks } from '../lib/format.ts';
import { Section, SectionHeading, Win } from './ui.tsx';

/**
 * Renders a line of the about buffer the way an editor with markdown
 * highlighting would: the syntax characters stay visible but dimmed, and the
 * content between them is styled. A span that runs past a line break keeps its
 * styling and simply has no delimiter to draw on that side.
 */
function renderLine(line: string, chunks: ReturnType<typeof inlineChunks>[number]): ReactNode {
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

  return (
    <span className="text-dim">
      {chunks.map((c, i) => {
        if (c.t === 'text') return <Fragment key={i}>{c.v}</Fragment>;
        const mark = c.t === 'bold' ? '**' : '`';
        return (
          <Fragment key={i}>
            {c.open && <span className="text-faint">{mark}</span>}
            <span className={c.t === 'bold' ? 'font-bold text-fg' : 'text-green'}>{c.v}</span>
            {c.close && <span className="text-faint">{mark}</span>}
          </Fragment>
        );
      })}
    </span>
  );
}

export function About() {
  const section = sections.find((s) => s.id === 'about')!;
  const lines = inlineChunks(about);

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
                  {line === '' ? ' ' : renderLine(line, lines[i] ?? [])}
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
