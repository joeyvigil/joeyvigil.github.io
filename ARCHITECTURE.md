# How this app works

A guide to the internals of the portfolio site — what the pieces are, how they
fit together, and why a few of them are built the way they are.

For setup and deploy commands, see [`README.md`](./README.md). This document is
about the code.

---

## Table of contents

- [The one idea](#the-one-idea)
- [Stack](#stack)
- [Boot sequence](#boot-sequence)
- [Component map](#component-map)
- [The data layer](#the-data-layer)
- [Theming](#theming)
- [Navigation and the scroll spy](#navigation-and-the-scroll-spy)
- [The terminal](#the-terminal)
- [The CRT overlay](#the-crt-overlay)
- [Hooks reference](#hooks-reference)
- [Motion and accessibility](#motion-and-accessibility)
- [Build and deploy](#build-and-deploy)
- [Recipes](#recipes)
- [Known wrinkles](#known-wrinkles)

---

## The one idea

Every section of the site is the **output of a Unix command that would plausibly
produce it**. That constraint drives almost every design decision in the
codebase.

| Section | Presented as | Program |
| --- | --- | --- |
| `home` | `neofetch` — ASCII Arch logo, key/value facts, colour blocks | `zsh` |
| `about` | a Neovim buffer with line numbers and a statusline | `nvim` |
| `stack` | `pacman -Q --groups` — skills grouped into repos | `pacman` |
| `work` | `git log --graph --decorate` — each role is a commit | `git` |
| `projects` | `ls` / `ls -la` — projects as files with permissions and sizes | `fish` |
| `edu` | `systemctl status` — degrees as systemd units | `systemd` |
| `contact` | `cat contact.txt`, ending in a `logout` | `cat` |

The chrome around them is a **Hyprland/Waybar desktop**: a status bar pinned to
the top with workspace pills, and tiled "windows" with a gradient active border.

The consequence for the code: components are thin renderers. All the words live
in `src/data/`, and a component's job is to project that data into the shape of
the command output it is imitating.

---

## Stack

| | |
| --- | --- |
| Build | Vite 8 |
| UI | React 19 (no router, no state library, no UI kit) |
| Types | TypeScript 7, strict + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes` |
| Styles | Tailwind CSS v4 via `@tailwindcss/vite` — CSS-first config, no `tailwind.config.js` |
| Font | JetBrains Mono Variable, self-hosted via `@fontsource-variable` |
| Runtime deps | `react`, `react-dom`. That is the whole list. |

No tracking, no cookies, no analytics. The only network request the app makes at
runtime is one optional `GET` to the GitHub API for the repo count.

---

## Boot sequence

```
index.html
  ├─ <html lang="en" data-theme="tokyo-night">   ← pre-paint placeholder
  ├─ meta / OG / JSON-LD Person schema
  ├─ <noscript> fallback pointing at GitHub + resume.pdf
  └─ <script type="module" src="/src/main.tsx">
        │
        └─ src/main.tsx
             ├─ import './styles/index.css'      ← themes + tokens + utilities
             └─ createRoot(#root).render(<StrictMode><App /></StrictMode>)
                    │
                    └─ src/App.tsx
                         ├─ useTheme()        → sets data-theme on <html>
                         ├─ useCrt()          → sets data-crt   on <html>
                         ├─ useSectionSpy()   → which section is active
                         ├─ <Waybar/>         → fixed top bar
                         ├─ <main> Hero About Stack Work Projects Edu Contact
                         ├─ <Footer/>
                         ├─ <Terminal/>       → mounted only when open
                         └─ <div class="crt-overlay"/>
```

Everything is in the DOM on first paint. There is no routing, no lazy loading,
and no fetch-on-mount for content — which is why the site is a plain static
bundle with no server rules.

`App.tsx` owns exactly three pieces of state: the theme, the CRT flag, and
whether the terminal is open. Everything else is local to a component.

---

## Component map

```
src/
├── App.tsx                 state owner + keybindings + layout
├── main.tsx                mount
├── types.ts                every shared interface (Section, Role, Project, …)
│
├── components/
│   ├── Waybar.tsx          top bar: workspaces, window title, modules, ThemeMenu
│   ├── Hero.tsx            boot log, name, CTAs, neofetch panel
│   ├── About.tsx           nvim buffer + inline-markdown renderer
│   ├── Stack.tsx           pacman package list, two columns
│   ├── Work.tsx            git log graph, collapsible commits
│   ├── Projects.tsx        filter + grid/list toggle, cards, ls -la table
│   ├── Edu.tsx             systemctl status units
│   ├── Contact.tsx         contact table + copy-to-clipboard
│   ├── Footer.tsx          /etc/portfolio-release
│   ├── Terminal.tsx        the interactive shell overlay
│   ├── ui.tsx              Win, Prompt, Section, SectionHeading, Chip,
│   │                       ExternalLink, LanguageBar
│   └── icons.tsx           15 inline SVG icons + LINK_ICON map
│
├── lib/
│   ├── commands.tsx        shell command registry, aliases, tab completion
│   ├── hooks.ts            all custom hooks
│   ├── scroll.ts           transform-immune section navigation
│   └── format.ts           Linguist colours, byte sizes, inline markdown
│
├── data/                   ← all content lives here
│   ├── site.ts             profile, section list, the about.md buffer
│   ├── experience.ts       7 roles
│   ├── projects.ts         13 projects + the tag/filter list
│   ├── skills.ts           8 repos, 59 packages
│   ├── education.ts        5 systemd units
│   └── themes.ts           9 themes
│
└── styles/index.css        themes, Tailwind tokens, window chrome, CRT, motion
```

### The shared primitives in `ui.tsx`

Four components do most of the visual work:

- **`<Win>`** — the tiled window. Titlebar with a path and a program name, a
  hairline border, and `win-glow`, which paints a gradient ring on hover using
  `mask-composite: exclude` (a padding-box mask XOR'd with a border-box mask
  leaves only the 1px frame). This is the Hyprland active-border effect.
- **`<Prompt>`** — `joey@arch:~$ <cmd>`, optionally with a blinking block caret.
  Every section opens with one, so the content below reads as its output.
- **`<Section>`** — wraps a `<section id>`, applies max-width and padding, and
  attaches `useReveal` so the section fades up the first time it is scrolled to.
- **`<SectionHeading>`** — the numbered rule with the section's path.

---

## The data layer

`src/data/` is the single source of truth. Components import from it and never
hard-code content. Adding a project is one object literal; no JSX required.

Each module leans on a metaphor defined in `types.ts`:

**`experience.ts` → `Role`** — a role is a commit. `hash` is a stable decorative
short-SHA, `refs` are git decorations (`HEAD -> main`, `tag: cloud-native`),
`bullets` render as `+` diff lines behind a `git show <hash>` disclosure, and
`earlier: true` hides a role behind the *"git log --skip=N"* button.

**`projects.ts` → `Project`** — `languages` is the raw JSON body from
`https://api.github.com/repos/joeyvigil/<repo>/languages`, pasted in unmodified.
`LanguageBar` turns those byte counts into the proportional bar, so the
percentages are real rather than eyeballed. `featured: true` promotes a project
into the three-up row at the top of the grid.

**`skills.ts` → `PackageGroup`** — skills grouped into pacman repos
(`core`, `web`, …). `explicit: true` follows pacman's own semantics: explicitly
installed packages are the headline skills, marked with a green dot; everything
else "came along as a dependency."

**`education.ts` → `Unit`** — degrees and certifications as systemd units, with
`Loaded:` / `Active:` / `Docs:` lines.

**`site.ts`** — `profile` (name, links, timezone, baked-in GitHub counts), the
`sections` array that drives both the Waybar and the section IDs, and `about`:
the about page stored as an array of lines. Storing it as lines rather than one
string is what lets the nvim view number them *and* lets the terminal's
`cat about.md` print the identical source.

---

## Theming

Nine themes, switchable from the bar or with `theme <name>` in the shell,
persisted to `localStorage['jv.theme']`. The mechanism is three links long:

```
  [data-theme='gruvbox'] { --t-accent: #fabd2f; ... }   ← the palette
                     │
                     ▼
  @theme inline { --color-accent: var(--t-accent); }    ← Tailwind token alias
                     │
                     ▼
  class="text-accent"                                   ← usage in components
```

Every theme block sets the same 17 `--t-*` slots. Sixteen are aliased into
Tailwind colours inside `@theme inline`; the seventeenth, `--t-sel`, is used
directly by the `::selection` rule.

Because the alias is `inline`, Tailwind emits `var(--t-accent)` into the
utilities rather than resolving the value at build time. Flipping
`document.documentElement.dataset.theme` therefore recolours the entire site
**with no React re-render and no class swapping** — the CSS cascade does it.

Adding a theme is one CSS block plus one line in `themes.ts`. No component
changes, ever.

`useTheme` also keeps the browser chrome honest: after each change it reads the
computed `--t-bg` and writes it into `<meta name="theme-color">`.

---

## Navigation and the scroll spy

This is the subtlest part of the codebase, and it was the subject of a real bug,
so it is worth reading before touching.

### Why navigation is hand-rolled

Sections carry the `reveal` class, which starts them at
`opacity: 0; transform: translateY(14px)`.

`scrollIntoView` and the browser's native fragment scroll both align against an
element's **transformed** box. So a jump would park the section correctly, the
reveal animation would then slide it 14px upward, and the section would end up
too high — with the *previous* section still under the header and highlighted in
the bar.

`src/lib/scroll.ts` sidesteps this by summing `offsetTop` up the
`offsetParent` chain, which is a **layout** measurement and immune to
transforms:

```ts
const top = Math.max(0, layoutTop(el) - SECTION_SCROLL_MARGIN);
window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
history.replaceState(null, '', `#${id}`);
```

`replaceState` rather than `pushState`, so clicking through seven sections does
not leave seven entries in the back button.

### The three numbers that must agree

```
                                    ┌──────────────────────────────┐
   0px  ─────────────────────────── │  Waybar (fixed, 44px tall)   │
                                    └──────────────────────────────┘
  72px  ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─   section rests here
                                              ↕ 32px of slack
 104px  ═══════════════════════════════════   ACTIVE_LINE (spy threshold)
```

| Value | Where | Must equal |
| --- | --- | --- |
| `SECTION_SCROLL_MARGIN = 72` | `src/lib/scroll.ts` | the CSS below |
| `section[id] { scroll-margin-top: 4.5rem }` | `src/styles/index.css` | 72px |
| `ACTIVE_LINE = 72 + 32` | `src/lib/hooks.ts` | *below* the resting position |

The CSS rule is the no-JS fallback for a direct `/#projects` page load; the
constant is what the click handler uses. They must match.

`ACTIVE_LINE` must sit **below** the resting position. If the threshold were
above it, a section that had just been scrolled to would never cross the line,
and the bar would permanently highlight the previous one. The 32px is slack for
sub-pixel scroll rounding.

> **The original bug:** `scroll-padding-top: 5.5rem` on the root *and*
> `scroll-mt-24` on sections both applied — and they sum. Sections landed 184px
> down against a 104px threshold. The root rule was deleted, leaving exactly one
> definition. Do not reintroduce a second one.

### The spy itself

`useSectionSpy` uses scroll position rather than `IntersectionObserver`, so that
a 300px section and a 3000px section behave identically: the active section is
simply the last one whose top has passed `ACTIVE_LINE`. Measurement is throttled
to one `requestAnimationFrame` per scroll burst, and anything within a
viewport-height of the document bottom snaps to the final section (otherwise a
short last section could never become active).

### Click handling

Waybar links are real `<a href="#work">` elements. `onClick` calls
`preventDefault()` only for a plain left-click — modifier and middle clicks fall
through untouched, so open-in-new-tab still works and the links remain
copy-pasteable.

---

## The terminal

`src/components/Terminal.tsx` plus `src/lib/commands.tsx`. It is a real
interpreter over a command registry, not a scripted animation.

### Opening it

| | |
| --- | --- |
| <kbd>`</kbd> anywhere | global `keydown` in `App.tsx`, suppressed while typing in a field |
| <kbd>Ctrl</kbd>+<kbd>`</kbd> | the same handler, but toggles — and works from inside the shell |
| `term` in the Waybar | toggle button; lit while the console is down |
| "open the terminal" in the footer | button |
| `/#term` | deep link, checked once on mount |
| <kbd>Esc</kbd>, `esc ✕`, click-away, `exit` | close |

Only the <kbd>Ctrl</kbd> binding closes. A bare backtick has to stay typeable
once focus is in the shell, so it opens and nothing more.

### Where it sits

It is a Quake console: full-bleed, hinged on the top edge, parked behind the
Waybar when closed and dropped down over the page when open.

```
z-60  crt-overlay          scanlines, over everything
z-50  Waybar               always on top, always live
z-40  the console          ◄── slides between here
z-30  click-away scrim         and behind the bar
z-0   the page
```

The console stops at the bar rather than covering it, and the scrim stops there
too, so the bar keeps working while the console is down — themes, CRT, the
clock, and the `term` toggle itself. That is the layer-shell arrangement the
whole design is imitating: a bar with an exclusive zone, and a window tiled
underneath it. `--bar-h` in `index.css` is the one place the two agree on that
height.

Because it animates in both directions it stays mounted, translated to
`-translate-y-[calc(100%+var(--bar-h))]` when closed. `inert` is what actually
takes it out of reach — out of the tab order and out of the accessibility tree —
rather than a `display: none` that would kill the transition.

Navigating from the Waybar closes it first: it covers the top of the page, and
the scroll lock it holds makes a jump behind it pointless. That is why `Waybar`
takes an `onNavigate` prop instead of calling `scrollToSection` itself.

### Chrome

The window is hinged on the top edge, so its chrome lives on the bottom one: a
statusline in the same idiom as the nvim one in `About` (`bash` block, host,
cwd, history count, close), with Hyprland's active-border gradient as the 1px
lip below it. Output stacks up off that bottom edge — `justify-end` inside the
scroll area — the way a game console fills, rather than leaving a void under two
lines of banner.

### The command contract

```ts
interface Command {
  name: string;
  usage: string;                                  // shown by `help`
  help: string;                                   // shown by `help`
  hidden?: boolean;                               // easter eggs
  complete?: (ctx) => string[];                   // Tab suggestions
  run: (args, ctx) => ReactNode[] | void;         // printed lines
}
```

`run` returns **React nodes**, not strings — which is how output gets syntax
colouring, and how `cat charmed/README.md` can render a real heading.

`help` builds itself by filtering the registry, and the footer's
`SHELL_COMMANDS` count reads `visibleCommandCount` from the same array. Adding a
command is one object in one file; nothing else needs updating.

Currently: **24 visible commands, 10 hidden ones, 19 aliases.**

The `CommandContext` handed to `run` is the bridge back to the app — it carries
`navigate`, `theme`/`setTheme`, `crt`/`setCrt`, `clear`, `close`, the history
array, and `cwd`/`setCwd`. That is why `theme gruvbox` typed into the shell and
the palette menu in the bar do exactly the same thing: one state, two front
doors. `cd stack` both scrolls the page and closes the overlay, because
`ctx.navigate` is wired to do both.

### Resolution order

```
"ll ~/projects"
   │
   ├─ split on whitespace          → ["ll", "~/projects"]
   ├─ ALIASES["ll"] === "ls"       → ["ls", "~/projects"]     (head only, args kept)
   ├─ commands.find(name === "ls")
   └─ command.run(["~/projects"], ctx)  → ReactNode[]  → pushed to the buffer
```

Unknown input prints `bash: <name>: command not found`.

### Line editing

Implemented by hand in `onKeyDown`:

| Key | Behaviour |
| --- | --- |
| <kbd>Tab</kbd> | one match completes; several print the list |
| <kbd>↑</kbd>/<kbd>↓</kbd> | history walk; the in-progress line is stashed and restored |
| <kbd>Ctrl</kbd>+<kbd>L</kbd> | clear buffer |
| <kbd>Ctrl</kbd>+<kbd>U</kbd> | kill line |
| <kbd>Ctrl</kbd>+<kbd>C</kbd> | echo `^C` — *unless* text is selected, so copy still works |
| <kbd>Esc</kbd> | close |

### The block cursor

A terminal cursor is a filled cell that inverts the character under it, which no
native caret does. So the real `<input>` is made fully transparent
(`text-transparent caret-transparent`) and stacked over a mirrored `<span>` that
re-renders the value split at the caret index:

```tsx
{value.slice(0, caret)}
<span className="caret-cell">{value[caret] ?? ' '}</span>
{value.slice(caret + 1)}
```

`caret-cell` animates `background`/`color` in a `steps(1)` keyframe, so it
inverts on the blink instead of hiding the character. Caret position is synced
from `selectionStart` on every key, click, and select event.

Accessibility is preserved: the input keeps a real `aria-label`, the output
region is `role="log" aria-live="polite"`, and the panel is `role="dialog"` with
a label. It is deliberately *not* `aria-modal` — the Waybar stays reachable
above it, so claiming a modal would be a lie. `useScrollLock` still freezes the
body while it is open and compensates for the scrollbar width so the page does
not jump; programmatic scrolling keeps working through it, which is what lets a
Waybar click still land.

---

## The CRT overlay

One fixed `<div aria-hidden className="crt-overlay" />` at the end of `App`,
carrying two stacked backgrounds:

- **scanlines** — `repeating-linear-gradient`, a 1px black line at 16% alpha
  every 3px
- **vignette** — `radial-gradient` darkening to 32% black at the edges

The whole thing sits at `opacity: 0.55`, dropping to `0.22` under
`[data-theme='latte']` where heavy scanlines would just read as dirt.
`pointer-events: none` means it never intercepts a click, `z-index: 60` puts it
above everything including the console, so the scanlines fall across that too,
and `@media print` drops it.

State lives in `useCrt`, writes `data-crt="on|off"` to `<html>`, persists to
`localStorage['jv.crt']`, and defaults on. `[data-crt='off'] .crt-overlay
{ display: none }` does the actual hiding — the element is always mounted.

Toggles: the `crt` module in the Waybar, or `crt [on|off]` in the shell.

---

## Hooks reference

All in `src/lib/hooks.ts`.

| Hook | What it does |
| --- | --- |
| `useTheme` | theme state → `data-theme`, `localStorage`, `<meta name="theme-color">` |
| `useCrt` | CRT flag → `data-crt`, `localStorage` |
| `useSectionSpy` | scroll-position-based active section, rAF-throttled |
| `useReveal` | `IntersectionObserver` that adds `reveal-in` once, then unobserves |
| `useTypewriter` | reveals lines character by character; drives the Hero boot log |
| `useGithubStats` | live repo/follower counts, `sessionStorage`-cached, with fallback |
| `useClock` | wall clock in `America/Denver` via `Intl.DateTimeFormat`, ticks every 15s |
| `useScrollLock` | freezes body scroll for the terminal, compensating for scrollbar width |
| `prefersReducedMotion` | plain function, not a hook — read at call time |

### `useGithubStats` in particular

The bar and the Hero both show a repo count. It is fetched once per session from
`api.github.com`, cached in `sessionStorage`, and **initialised** from the
numbers baked into `site.ts`. On rate limit or network failure the `catch` is a
deliberate no-op: the baked-in number stays. The result is that the count never
renders as a spinner, a skeleton, or a zero — it is correct-ish immediately and
exact once the API answers.

---

## Motion and accessibility

- **Reduced motion is a first-class path, not a disable switch.** `useTypewriter`
  and `useReveal` check `prefersReducedMotion` and take a *different code path* —
  the typewriter starts with all lines already present, the reveal adds
  `reveal-in` immediately without an observer, and `scrollToSection` uses
  `behavior: 'auto'`. The CSS block is a backstop, not the mechanism.
- Decorative ASCII (the Arch logo, box rules, `▪`, `●`, `⋮`) is `aria-hidden`.
- Every risky Unicode glyph was replaced with an inline SVG in `icons.tsx`,
  because a missing glyph renders as a tofu box on machines without the font.
- The `LanguageBar` is `role="img"` with the full percentage breakdown in its
  `aria-label` — the visual bar carries no information a screen reader misses.
- A skip link is the first focusable element; `:focus-visible` gets a 2px accent
  outline everywhere.
- `@media print` drops the bar, the terminal, the footer, and the CRT overlay
  (`.no-print`) and prints black-on-white.
- Linguist's colours for C (`#555`) and Dockerfile (`#384d54`) are invisible on a
  dark ground, so `format.ts` lifts both just far enough to read.

---

## Build and deploy

```bash
npm run dev        # vite dev server
npm run build      # tsc -b && vite build  →  dist/
npm run typecheck  # tsc -b, no emit
```

TypeScript is split into **project references** because `vite.config.ts` runs in
Node and the app runs in the browser — they need different `lib` and `types`:

```
tsconfig.json          files: [], references both
├── tsconfig.app.json  include: src,           types: vite/client, DOM libs
└── tsconfig.node.json include: vite.config.ts, types: node
```

`tsc -b` builds both. This is why `npm run build` catches a `process.env` typo in
the Vite config *and* a DOM typo in a component.

### GitHub Pages

`.github/workflows/deploy.yml` builds and deploys on every push to `main`. The
only interesting part is the base path, which it derives from the repo name:

```yaml
BASE_PATH: >-
  ${{ endsWith(github.event.repository.name, '.github.io')
      && '/'
      || format('/{0}/', github.event.repository.name) }}
```

A user site (`joeyvigil.github.io`) is served from the domain root; any other
repo is served from `/<repo>/` and needs a matching Vite `base`. Renaming the
repo requires no code change.

Deploying anywhere else (Vercel, Cloudflare Pages, Netlify): build, publish
`dist`, set nothing.

---

## Recipes

**Add a project** — one object in `src/data/projects.ts`. Fetch
`https://api.github.com/repos/<user>/<repo>/languages` and paste the JSON in as
`languages`. Set `featured: true` for the top row. The filter counts, the
`ls -la` size column, and the shell's `ls projects` / `cat <slug>/README.md` all
update on their own.

**Add a role** — one object in `src/data/experience.ts`. Invent a `hash`, set
`earlier: true` to fold it behind the *show earlier history* button. Keep it in
step with the source `.docx`; a recruiter will read both.

**Add a theme** — a `[data-theme='name']` block in `src/styles/index.css`
defining all 17 `--t-*` slots, plus one line in `src/data/themes.ts`. It appears
in the bar menu and in `theme list` automatically.

**Add a shell command** — one object in the `commands` array in
`src/lib/commands.tsx`. `help`, tab completion, and the footer count pick it up.

**Change where sections park under the bar** — change *both* numbers named in
[Navigation and the scroll spy](#navigation-and-the-scroll-spy), and keep
`ACTIVE_LINE` below the new resting position.

**Rewrite the about page** — edit the `about` array in `src/data/site.ts`. It is
line-oriented; `**bold**` and `` `code` `` are the only markup, and the renderer
in `About.tsx` deliberately shows the syntax characters dimmed, the way an editor
with markdown highlighting does.

---

## Known wrinkles

- **`index.html` hard-codes `data-theme="tokyo-night"`** while `defaultTheme` is
  `arch`, so the very first paint is tokyo-night before React takes over. A
  returning visitor with a saved theme sees the same brief flash. The fix, if it
  starts to bother you, is a tiny inline script in `<head>` that reads
  `localStorage['jv.theme']` and stamps `data-theme` before first paint — the
  standard no-FOUC dance. `<meta name="theme-color">` has the same stale initial
  value, corrected on mount by `useTheme`.
- **Two numbers must agree by hand** — `SECTION_SCROLL_MARGIN` in `scroll.ts` and
  `scroll-margin-top` in `index.css`. Nothing enforces it; both carry comments
  pointing at the other.
- **The `--t-*` comment in `index.css` says 18 slots.** There are 17.
- **`public/resume.pdf` is committed and publicly indexable**, including the
  phone number and email in it. That is intentional for a job hunt, but it is
  worth knowing it is not just linked — it is crawlable.
- **The canonical/OG URLs in `index.html` are absolute** and point at
  `https://joeyvigil.github.io/`. Deploying to a different host means editing
  them, or link previews will 404. `og:image` in particular cannot be relative.
