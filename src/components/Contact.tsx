import { useState } from 'react';
import { profile, sections } from '../data/site.ts';
import { Prompt, Section, SectionHeading, Win } from './ui.tsx';

const rows: { key: string; label: string; href: string; external: boolean }[] = [
  { key: 'email', label: profile.email, href: `mailto:${profile.email}`, external: false },
  { key: 'github', label: 'github.com/joeyvigil', href: profile.github, external: true },
  {
    key: 'linkedin',
    label: 'linkedin.com/in/joeyvigil',
    href: profile.linkedin,
    external: true,
  },
  { key: 'studio', label: 'squeakincgames.com', href: profile.studio, external: true },
  { key: 'resume', label: 'resume.pdf', href: profile.resume, external: false },
];

export function Contact() {
  const section = sections.find((s) => s.id === 'contact')!;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — the mailto link still works */
    }
  };

  return (
    <Section id="contact">
      <SectionHeading index={section.ws} title="contact" path={section.path} meta="1 file" />

      <Win title={section.path} program="cat">
        <Prompt cwd="~" cmd="cat contact.txt" />

        <p className="mt-5 max-w-2xl text-dim">
          Open to <span className="font-bold text-fg">full stack, backend, and AI/ML</span>{' '}
          engineering roles — {profile.location} or remote. Also happy to talk about Arch
          ricing, tabletop game design, or why your keyboard should have fewer keys.
        </p>

        <dl className="mt-6 grid max-w-2xl grid-cols-[minmax(4.5rem,auto)_1fr] gap-x-4 gap-y-1.5 text-sm">
          {rows.map((row) => (
            <div key={row.key} className="contents">
              <dt className="text-accent">{row.key}</dt>
              <dd className="flex min-w-0 flex-wrap items-center gap-2">
                <a
                  href={row.href}
                  {...(row.external
                    ? { target: '_blank', rel: 'noreferrer noopener' }
                    : row.key === 'resume'
                      ? { download: '' }
                      : {})}
                  className="min-w-0 truncate text-dim underline decoration-line underline-offset-4 transition-colors hover:text-fg hover:decoration-accent"
                >
                  {row.label}
                </a>
                {row.key === 'email' ? (
                  <button
                    type="button"
                    onClick={copy}
                    className="shrink-0 rounded border border-line bg-inset px-1.5 py-0.5 text-[11px] text-faint transition-colors hover:border-accent hover:text-accent"
                  >
                    {copied ? '✓ copied' : 'copy'}
                  </button>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 border-t border-line pt-5 text-sm">
          <Prompt cwd="~" cmd="exit" />
          <p className="mt-1 text-faint">logout</p>
          <p className="text-faint">
            Connection to {profile.host} closed.
            <span className="caret ml-2 align-text-bottom" aria-hidden />
          </p>
        </div>
      </Win>
    </Section>
  );
}
