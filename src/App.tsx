import { useCallback, useEffect, useState } from 'react';
import { sections } from './data/site.ts';
import { useCrt, useSectionSpy, useTheme } from './lib/hooks.ts';
import type { SectionId } from './types.ts';
import { About } from './components/About.tsx';
import { Contact } from './components/Contact.tsx';
import { Edu } from './components/Edu.tsx';
import { Footer } from './components/Footer.tsx';
import { Hero } from './components/Hero.tsx';
import { Projects } from './components/Projects.tsx';
import { Stack } from './components/Stack.tsx';
import { Terminal } from './components/Terminal.tsx';
import { Waybar } from './components/Waybar.tsx';
import { Work } from './components/Work.tsx';

const SECTION_IDS = sections.map((s) => s.id) as readonly SectionId[];

/** Don't hijack a keystroke the user meant for a text field. */
function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return (
    el.tagName === 'INPUT' ||
    el.tagName === 'TEXTAREA' ||
    el.tagName === 'SELECT' ||
    el.isContentEditable
  );
}

export default function App() {
  const { theme, setTheme } = useTheme();
  const { crt, setCrt } = useCrt();
  const [termOpen, setTermOpen] = useState(false);
  const active = useSectionSpy(SECTION_IDS);

  const openTerminal = useCallback(() => setTermOpen(true), []);
  const closeTerminal = useCallback(() => setTermOpen(false), []);

  const navigate = useCallback((id: SectionId) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  /* /#term deep-links straight into the shell. */
  useEffect(() => {
    if (window.location.hash === '#term') setTermOpen(true);
  }, []);

  /* ` opens the terminal, the way a dropdown terminal is bound on the desktop. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (termOpen || isTyping(e.target) || e.metaKey || e.altKey) return;
      if (e.key === '`' || (e.ctrlKey && e.key === '`')) {
        e.preventDefault();
        setTermOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [termOpen]);

  return (
    <>
      <a
        href="#about"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-14 focus:z-[80] focus:rounded focus:border focus:border-accent focus:bg-panel focus:px-3 focus:py-2 focus:text-accent"
      >
        Skip to content
      </a>

      <Waybar
        active={active}
        theme={theme}
        setTheme={setTheme}
        crt={crt}
        setCrt={setCrt}
        onOpenTerminal={openTerminal}
      />

      {/* background */}
      <div aria-hidden className="page-grid pointer-events-none fixed inset-0 -z-10" />

      <main id="main">
        <Hero theme={theme} />
        <About />
        <Stack />
        <Work />
        <Projects />
        <Edu />
        <Contact />
      </main>

      <Footer onOpenTerminal={openTerminal} />

      <Terminal
        open={termOpen}
        onClose={closeTerminal}
        onNavigate={navigate}
        theme={theme}
        setTheme={setTheme}
        crt={crt}
        setCrt={setCrt}
      />

      <div aria-hidden className="crt-overlay" />
    </>
  );
}
