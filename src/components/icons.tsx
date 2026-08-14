/**
 * Inline SVG icons. Unicode symbols look great in a terminal and terrible in a
 * browser — half of them fall back to tofu depending on the font stack — so
 * anything that has to render reliably lives here instead.
 */
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { title?: string };

function Svg({ title, children, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

export const IconExternal = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6.5 3H3.5A1.5 1.5 0 0 0 2 4.5v8A1.5 1.5 0 0 0 3.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-3" />
    <path d="M9.5 2H14v4.5M14 2 7.5 8.5" />
  </Svg>
);

export const IconCode = (p: IconProps) => (
  <Svg {...p}>
    <path d="m5 4.5-3.5 3.5 3.5 3.5M11 4.5 14.5 8 11 11.5M9.5 2.5l-3 11" />
  </Svg>
);

export const IconDownload = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 1.5v8.5M4.5 7 8 10.5 11.5 7M2 12.5v1A1 1 0 0 0 3 14.5h10a1 1 0 0 0 1-1v-1" />
  </Svg>
);

export const IconStore = (p: IconProps) => (
  <Svg {...p}>
    <rect x="4" y="1.5" width="8" height="13" rx="1.5" />
    <path d="M7 12.5h2" />
  </Svg>
);

export const IconDocs = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2.5 2.5h4a2 2 0 0 1 1.5.7 2 2 0 0 1 1.5-.7h4v10h-4a2 2 0 0 0-1.5.7 2 2 0 0 0-1.5-.7h-4z" />
    <path d="M8 3.2v10" />
  </Svg>
);

export const IconPlus = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="8" cy="8" r="6.25" />
    <path d="M8 5.25v5.5M5.25 8h5.5" />
  </Svg>
);

export const IconGithub = (p: IconProps) => (
  <Svg {...p} strokeWidth="0" fill="currentColor">
    <path d="M8 .5a7.5 7.5 0 0 0-2.37 14.62c.37.07.5-.16.5-.36l-.01-1.26c-2.09.45-2.53-1-2.53-1-.34-.87-.83-1.1-.83-1.1-.68-.47.05-.46.05-.46.75.05 1.15.77 1.15.77.67 1.15 1.76.82 2.19.63.07-.49.26-.82.48-1.01-1.67-.19-3.42-.83-3.42-3.71 0-.82.29-1.49.77-2.01-.08-.19-.34-.95.07-1.99 0 0 .63-.2 2.06.77a7.1 7.1 0 0 1 3.76 0c1.43-.97 2.06-.77 2.06-.77.41 1.04.15 1.8.08 1.99.48.52.77 1.19.77 2.01 0 2.89-1.76 3.52-3.43 3.7.27.23.51.69.51 1.4l-.01 2.07c0 .2.14.44.51.36A7.5 7.5 0 0 0 8 .5" />
  </Svg>
);

export const IconLinkedin = (p: IconProps) => (
  <Svg {...p} strokeWidth="0" fill="currentColor">
    <path d="M3.4 1.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2M2 6h2.8v8.5H2zM6.5 6h2.7v1.2c.4-.7 1.3-1.4 2.6-1.4 2 0 2.9 1.2 2.9 3.5v5.2h-2.8V9.9c0-1.2-.4-1.8-1.3-1.8-1 0-1.5.7-1.5 1.9v4.5H6.5z" />
  </Svg>
);

export const IconMail = (p: IconProps) => (
  <Svg {...p}>
    <rect x="1.5" y="3" width="13" height="10" rx="1.5" />
    <path d="m2 4.5 6 4.25 6-4.25" />
  </Svg>
);

export const IconTerminal = (p: IconProps) => (
  <Svg {...p}>
    <path d="m2.5 4 3 3-3 3M7.5 11h6" />
  </Svg>
);

export const IconPalette = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 1.75a6.25 6.25 0 0 0 0 12.5c.7 0 1.25-.56 1.25-1.25 0-.33-.12-.62-.33-.84a1.24 1.24 0 0 1 .92-2.08h1.47a3.44 3.44 0 0 0 3.44-3.44c0-2.7-2.58-4.89-6.75-4.89" />
    <circle cx="4.9" cy="7.6" r=".9" fill="currentColor" strokeWidth="0" />
    <circle cx="6.9" cy="4.6" r=".9" fill="currentColor" strokeWidth="0" />
    <circle cx="10.4" cy="5.1" r=".9" fill="currentColor" strokeWidth="0" />
  </Svg>
);

export const IconClock = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="8" cy="8" r="6.25" />
    <path d="M8 4.5V8l2.25 1.5" />
  </Svg>
);

export const IconStar = (p: IconProps) => (
  <Svg {...p} strokeWidth="0" fill="currentColor">
    <path d="m8 1.6 1.86 3.9 4.14.6-3 3.03.71 4.27L8 11.38l-3.71 2.02.7-4.27-3-3.03 4.15-.6z" />
  </Svg>
);

export const IconScanlines = (p: IconProps) => (
  <Svg {...p}>
    <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="1.5" />
    <path d="M1.75 6.25h12.5M1.75 9.75h12.5" />
  </Svg>
);

export const IconArch = (p: IconProps) => (
  <Svg {...p} strokeWidth="0" fill="currentColor">
    <path d="M8 1c.86 2.1 1.38 3.48 2.34 5.52-.6-.62-1.34-1.32-2.34-2.12-2 1.55-2.9 2.5-3.35 3.32.6-.35 1.3-.63 2.16-.7-.9 1.2-1.62 2.03-2.24 2.6-.7.35-1.5.85-2.53 1.42L1 15h14l-1.05-3.96c-1.03-.57-1.83-1.07-2.53-1.42-1.4-1.3-2.35-3.06-3.42-5.22V1z" />
  </Svg>
);

export const LINK_ICON = {
  live: IconExternal,
  source: IconCode,
  aur: IconDownload,
  store: IconStore,
  docs: IconDocs,
  invite: IconPlus,
} as const;
