import { useCallback, useEffect, useRef, useState } from 'react';
import { defaultTheme, isThemeId, type ThemeId } from '../data/themes.ts';
import { profile } from '../data/site.ts';
import type { SectionId } from '../types.ts';

const THEME_KEY = 'jv.theme';
const CRT_KEY = 'jv.crt';

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/* -------------------------------------------------------------------------- */

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    if (typeof window === 'undefined') return defaultTheme;
    const stored = window.localStorage.getItem(THEME_KEY);
    return stored && isThemeId(stored) ? stored : defaultTheme;
  });

  useEffect(() => {
    document.documentElement.dataset['theme'] = theme;
    window.localStorage.setItem(THEME_KEY, theme);
    // Keep the browser chrome in step with the page.
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--t-bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
  }, [theme]);

  const setTheme = useCallback((next: ThemeId) => setThemeState(next), []);
  return { theme, setTheme };
}

export function useCrt() {
  const [crt, setCrtState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.localStorage.getItem(CRT_KEY) !== 'off';
  });

  useEffect(() => {
    document.documentElement.dataset['crt'] = crt ? 'on' : 'off';
    window.localStorage.setItem(CRT_KEY, crt ? 'on' : 'off');
  }, [crt]);

  return { crt, setCrt: setCrtState };
}

/* -------------------------------------------------------------------------- */

/**
 * A section becomes current once its top crosses this line. Kept below the
 * resting position (`SECTION_SCROLL_MARGIN`, 72px) so a completed jump always
 * lands inside the active band, with slack for sub-pixel scroll rounding — if
 * this line sat above the resting position, a clicked section would never
 * register and the bar would keep the previous one highlighted.
 */
const ACTIVE_LINE = 72 + 32;

/**
 * Which section is under the header right now. Uses scroll position rather than
 * IntersectionObserver so that very tall and very short sections behave the
 * same way — the active section is simply the last one whose top has passed.
 */
export function useSectionSpy(ids: readonly SectionId[], line = ACTIVE_LINE): SectionId {
  const [active, setActive] = useState<SectionId>(ids[0] ?? 'home');

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      let current: SectionId = ids[0] ?? 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) current = id;
      }
      // Anything within a viewport-height of the bottom counts as the last one.
      const atBottom =
        window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
      if (atBottom) current = ids[ids.length - 1] ?? current;
      setActive((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ids, line]);

  return active;
}

/* -------------------------------------------------------------------------- */

/** Adds `reveal-in` the first time an element scrolls into view. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.classList.add('reveal-in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-in');
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return ref;
}

/* -------------------------------------------------------------------------- */

/**
 * Reveals `lines` one character at a time. Returns the visible prefix of each
 * line plus how many lines are complete. Instant under reduced-motion.
 */
export function useTypewriter(lines: readonly string[], charMs = 12, lineGapMs = 90) {
  const instant = useRef(prefersReducedMotion()).current;
  const [visible, setVisible] = useState<string[]>(() => (instant ? [...lines] : []));
  const [done, setDone] = useState(instant);

  useEffect(() => {
    if (instant) return;
    let cancelled = false;
    let line = 0;
    let char = 0;
    const out: string[] = [];

    const tick = () => {
      if (cancelled) return;
      const target = lines[line];
      if (target === undefined) {
        setDone(true);
        return;
      }
      char += 1;
      out[line] = target.slice(0, char);
      setVisible([...out]);

      if (char >= target.length) {
        line += 1;
        char = 0;
        timer = window.setTimeout(tick, lineGapMs);
      } else {
        timer = window.setTimeout(tick, charMs);
      }
    };

    let timer = window.setTimeout(tick, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [lines, charMs, lineGapMs, instant]);

  return { visible, done };
}

/* -------------------------------------------------------------------------- */

export interface GithubStats {
  publicRepos: number;
  followers: number;
  live: boolean;
}

const GH_CACHE = 'jv.gh';

/**
 * Live repo/follower counts, cached for the session. Falls back to the numbers
 * baked into the build if the API is rate-limited or unreachable — the bar
 * should never show a spinner or a zero.
 */
export function useGithubStats(): GithubStats {
  const [stats, setStats] = useState<GithubStats>({
    publicRepos: profile.publicRepos,
    followers: profile.followers,
    live: false,
  });

  useEffect(() => {
    const cached = sessionStorage.getItem(GH_CACHE);
    if (cached) {
      try {
        setStats({ ...(JSON.parse(cached) as GithubStats), live: true });
        return;
      } catch {
        sessionStorage.removeItem(GH_CACHE);
      }
    }

    const ac = new AbortController();
    fetch(`https://api.github.com/users/${profile.githubUser}`, { signal: ac.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { public_repos?: number; followers?: number }) => {
        const next = {
          publicRepos: data.public_repos ?? profile.publicRepos,
          followers: data.followers ?? profile.followers,
        };
        sessionStorage.setItem(GH_CACHE, JSON.stringify(next));
        setStats({ ...next, live: true });
      })
      .catch(() => {
        /* keep the baked-in numbers */
      });

    return () => ac.abort();
  }, []);

  return stats;
}

/* -------------------------------------------------------------------------- */

/** Wall clock in the profile's timezone, updated on the minute boundary. */
export function useClock(): string {
  const format = useCallback(
    () =>
      new Intl.DateTimeFormat('en-US', {
        timeZone: profile.timezone,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date()),
    [],
  );

  const [now, setNow] = useState(format);

  useEffect(() => {
    const id = window.setInterval(() => setNow(format()), 15_000);
    return () => window.clearInterval(id);
  }, [format]);

  return now;
}

/* -------------------------------------------------------------------------- */

/** Locks body scroll while an overlay is open, without a layout jump. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const { body } = document;
    const width = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = body.style.overflow;
    const prevPad = body.style.paddingRight;
    body.style.overflow = 'hidden';
    if (width > 0) body.style.paddingRight = `${width}px`;
    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPad;
    };
  }, [locked]);
}
