# joeyvigil — portfolio

A developer portfolio that reads like a terminal session on an Arch box: a
Waybar-style status bar, tiled windows with Hyprland's gradient active border,
and content presented as the output of the commands that would actually produce
it — `neofetch`, `pacman -Q`, `git log --graph`, `ls -la`, `systemctl status`.

There is also a real shell — a Quake console that drops down under the bar.
Press <kbd>`</kbd> anywhere, <kbd>Ctrl</kbd>+<kbd>`</kbd> to toggle it, or hit
`term` in the bar.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4. No UI library, no
tracking, no cookies, one self-hosted font.

For how the internals actually work — the theming chain, the scroll spy, the
shell — see [ARCHITECTURE.md](./ARCHITECTURE.md).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # typecheck + production build to dist/
npm run preview    # serve dist/
npm run typecheck  # tsc -b, no emit
```

## Where things live

```
src/
  data/            all the content — edit here, not in components
    site.ts        name, links, the about.md buffer
    experience.ts  roles, rendered as commits
    projects.ts    projects, incl. real GitHub language byte counts
    skills.ts      skills, grouped as pacman repos
    education.ts   degrees and exams, as systemd units
    themes.ts      the theme list
  components/      one file per section, plus ui.tsx and icons.tsx
  lib/
    commands.tsx   the shell's command registry
    hooks.ts       theme, scroll spy, typewriter, GitHub stats, scroll lock
    format.ts      language colours, sizes, inline markdown
  styles/index.css themes, Tailwind tokens, window chrome, CRT overlay
```

### Editing the content

Everything a recruiter reads comes from `src/data/`. The components take those
modules as their only source, so adding a project is one object in
`projects.ts` and adding a role is one object in `experience.ts` — no JSX
required.

`languages` on a project is the raw response from
`https://api.github.com/repos/joeyvigil/<repo>/languages`, which is what draws
the language bar. Paste it in as-is.

### Themes

Nine of them, switchable from the bar or with `theme <name>` in the shell, and
remembered in `localStorage`. Each one sets the same 18 `--t-*` variables in
`src/styles/index.css`; Tailwind's tokens alias those, so a new theme is one
block of CSS and one line in `src/data/themes.ts` — no component changes.

Palettes are the upstream ones (Tokyo Night, Catppuccin, Gruvbox, Nord, Rosé
Pine, Everforest) plus `arch`, `matte-black`, and `latte` for daylight.

### The shell

Commands live in `src/lib/commands.tsx`. Each one declares its `usage`, its
`help` line, an optional `complete()` for Tab, and a `run()` that returns
React nodes to print. `help` builds itself from the registry, so a new command
only has to be added once.

It supports Tab completion, <kbd>↑</kbd>/<kbd>↓</kbd> history,
<kbd>Ctrl</kbd>+<kbd>L</kbd>, <kbd>Ctrl</kbd>+<kbd>U</kbd>,
<kbd>Ctrl</kbd>+<kbd>C</kbd>, and aliases. `/#term` deep-links into it. The bar
stays live while it is down, so themes and navigation keep working.

## Deploying

Every section is in the DOM on first paint, so the site is a plain static
bundle — no SSR, no router, no fallback rules.

**GitHub Pages** — `.github/workflows/deploy.yml` builds and deploys on every
push to `main`. It sets Vite's `base` automatically: `/` for a
`<user>.github.io` repo, `/<repo>/` for anything else. Enable it under
*Settings → Pages → Source → GitHub Actions*.

**Vercel / Cloudflare Pages / Netlify** — build `npm run build`, publish
`dist`, no base path needed.

Before going live, update the canonical and Open Graph URLs in `index.html`
(they currently point at `https://joeyvigil.github.io/`) — the `og:image` has
to be an absolute URL for previews to render.

## Regenerating assets

`public/og.png` and `public/apple-touch-icon.png` are checked in. If the
favicon or the social card changes:

```bash
rsvg-convert -w 180 -h 180 public/favicon.svg -o public/apple-touch-icon.png
```

`public/resume.pdf` is exported from the source `.docx`:

```bash
soffice --headless --convert-to pdf --outdir public Resume_JoeyVigilv25.docx
mv public/Resume_JoeyVigilv25.pdf public/resume.pdf
```

Keep `src/data/experience.ts` and the `.docx` in step — the site and the
download are the same employment history, and a recruiter will read both.

## Notes

- Reduced motion is respected — the boot sequence, reveals, and the cursor all
  stop for `prefers-reduced-motion: reduce`.
- The GitHub repo count in the bar is fetched live and cached per session; it
  falls back to the number baked into `src/data/site.ts` when the API is
  rate-limited, so it never shows a spinner or a zero.
- `@media print` drops the chrome and prints on white.
