import { prefersReducedMotion } from './hooks.ts';

/**
 * Where a section parks below the viewport top. Must stay in step with
 * `section[id] { scroll-margin-top }` in src/styles/index.css, which is the
 * no-JS fallback for a direct `/#projects` load.
 */
export const SECTION_SCROLL_MARGIN = 72; // 4.5rem

/**
 * Layout position of an element, ignoring transforms.
 *
 * This is the whole reason navigation is driven from JS rather than left to the
 * browser's fragment scroll. Sections start life with the reveal animation's
 * `translateY(14px)` still applied, and `scrollIntoView` aligns against an
 * element's *transformed* box — so the browser parks the section correctly,
 * the reveal then animates it 14px upward, and it ends up too high with the
 * previous section still under the header. Measuring offsetTop sidesteps the
 * transform entirely.
 */
function layoutTop(el: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = el;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/** Scroll a section under the header, landing at exactly one known offset. */
export function scrollToSection(id: string, updateHash = true): void {
  const el = document.getElementById(id);
  if (!el) return;

  const top = Math.max(0, layoutTop(el) - SECTION_SCROLL_MARGIN);
  window.scrollTo({
    top,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });

  // Keep the address bar honest without pushing a history entry per click.
  if (updateHash) history.replaceState(null, '', `#${id}`);
}
