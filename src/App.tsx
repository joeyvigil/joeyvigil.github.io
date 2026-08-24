import { useCallback, useEffect, useState } from 'react';
import { sections } from './data/site.ts';
import { useCrt, useSectionSpy, useTheme } from './lib/hooks.ts';
import { scrollToSection } from './lib/scroll.ts';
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
  const toggleTerminal = useCallback(() => setTermOpen((v) => !v), []);

  /* Going somewhere rolls the console back up: it covers the top of the page,
     and the scroll lock it holds would swallow the jump anyway. */
  const navigate = useCallback((id: SectionId) => {
    setTermOpen(false);
    scrollToSection(id);
  }, []);

  /* /#term deep-links straight into the shell. */
  useEffect(() => {
    if (window.location.hash === '#term') setTermOpen(true);
  }, []);

  /* ` drops the console down and ctrl+` toggles it, the way a dropdown
     terminal is bound on the desktop. Only the ctrl binding closes it: a bare
     backtick has to stay typeable once focus is in the shell. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '`' || e.metaKey || e.altKey) return;
      if (e.ctrlKey) {
        e.preventDefault();
        setTermOpen((v) => !v);
        return;
      }
      if (termOpen || isTyping(e.target)) return;
      e.preventDefault();
      setTermOpen(true);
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
        onNavigate={navigate}
        termOpen={termOpen}
        onToggleTerminal={toggleTerminal}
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
