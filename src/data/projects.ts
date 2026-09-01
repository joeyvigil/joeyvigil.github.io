import type { Project, ProjectTag } from '../types.ts';

export const tagList: { id: ProjectTag | 'all'; flag: string }[] = [
  { id: 'all', flag: '--all' },
  { id: 'full-stack', flag: '--full-stack' },
  { id: 'ai', flag: '--ai' },
  { id: 'terminal', flag: '--terminal' },
  { id: 'desktop', flag: '--desktop' },
  { id: 'web', flag: '--web' },
  { id: 'games', flag: '--games' },
  { id: 'hardware', flag: '--hardware' },
];

/** Language byte counts come from the GitHub API, so the bars are honest. */
export const projects: Project[] = [
  {
    slug: 'charmed',
    name: 'charmed.lol',
    tagline: 'A free, no-swipe dating app — search by what matters, message anyone.',
    blurb:
      'Most dating apps hand you a random deck and only let you talk to people who swiped back. Charmed inverts that: you search by age, distance, interests, and intent, then message anyone. One FastAPI backend serves a React web app and a React Native mobile app over a single real-time WebSocket, in production on a $0 cloud stack.',
    year: '2025 → 2026',
    mtime: 'Jun 24  2026',
    tags: ['full-stack', 'web'],
    featured: true,
    stack: [
      'FastAPI',
      'PostgreSQL',
      'React',
      'React Native',
      'Expo',
      'WebSockets',
      'JWT',
      'Docker',
      'GitHub Actions',
    ],
    links: [
      { label: 'charmed.lol', href: 'https://charmed.lol', kind: 'live' },
      { label: 'api docs', href: 'https://api.charmed.lol/docs', kind: 'docs' },
      { label: 'source', href: 'https://github.com/joeyvigil/charmed-dating', kind: 'source' },
    ],
    highlights: [
      'One app-wide WebSocket multiplexes live chat, typing indicators, read receipts, presence, and notifications — auto-reconnecting, with a REST polling fallback when the socket drops.',
      'Privacy engineered rather than promised: coordinates are snapped to ~1 km on write, enforced server-side, and raw lat/lon never leave the database — peers only ever see a rounded distance, so nobody can trilaterate a home address.',
      'Auth built from primitives — bcrypt directly, email verification gating, single-use time-limited resets that refuse to leak whether an account exists, and IP rate limiting on auth and messaging.',
      'Web and mobile share the same API and the same on-device NSFW photo screening pass before upload.',
      '122 backend tests, green on both SQLite and Postgres, with GitHub Actions running the suite and a production build on every push.',
    ],
    languages: { JavaScript: 330581, Python: 247207, CSS: 46624, HTML: 2417, Mako: 704 },
  },
  {
    slug: 'omasettings',
    name: 'omasettings',
    tagline: 'A terminal UI for every Omarchy setting — shipped on the AUR.',
    blurb:
      'Omarchy configures a Hyprland desktop through a dozen dotfiles in a half-dozen formats. omasettings puts all of it behind one menu — theme, gaps, keybindings, monitors, audio, power, snapshots — showing each setting\'s current value beside it, with a global search across the lot.',
    year: '2026',
    mtime: 'Jul 29  2026',
    tags: ['terminal', 'desktop'],
    featured: true,
    stars: 3,
    stack: ['Bash', 'gum', 'Hyprland', 'Wayland', 'PKGBUILD', 'AUR'],
    links: [
      { label: 'AUR package', href: 'https://aur.archlinux.org/packages/omasettings', kind: 'aur' },
      { label: 'source', href: 'https://github.com/joeyvigil/omasettings', kind: 'source' },
    ],
    highlights: [
      'Anything Omarchy already has a command for is delegated to `omarchy ...` so its hooks still fire; everything else is edited in place by a writer per file format that preserves comments and layout.',
      'Every edit is backed up first. Hyprland changes are reloaded and checked with `hyprctl configerrors`, and the backup is offered back if the config does not survive.',
      'A diff view of everything you have changed from Omarchy defaults, and a restore picker over every backup it has taken.',
      'Nothing under `~/.local/share/omarchy/` is ever written to — upstream stays upstream.',
      'Packaged and published to the AUR, installable from the Omarchy install menu without touching a terminal.',
    ],
    languages: { Shell: 169446 },
  },
  {
    slug: 'dans-labyrinth',
    name: "Dan's Labyrinth",
    tagline: 'Maze tower defense where your towers are the walls. Live on Google Play.',
    blurb:
      'A tower defense game with a maze problem underneath it: towers double as walls, and enemies path through whatever gaps you leave, so every placement rewrites the route. Twenty hand-authored campaign levels, ten towers, boss rounds, infinite escalating waves, and a global leaderboard.',
    year: '2026',
    mtime: 'Jun 30  2026',
    tags: ['games'],
    featured: true,
    stack: ['Godot 4.6', 'GDScript', 'Android', 'Pathfinding'],
    links: [
      {
        label: 'Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.joeyvigil.danslabyrinth',
        kind: 'store',
      },
    ],
    highlights: [
      'Enemy pathfinding re-solves against the live tower layout, so blocking a lane is a design decision rather than a bug.',
      'A 20-level hand-authored campaign plus an endless mode with escalating waves and boss rounds.',
      'Ten distinct towers with their own roles, and a global leaderboard.',
      'Shipped to the Google Play store — signing, store listing, release track, and all.',
    ],
    note: 'Closed source · published on Google Play',
  },
  {
    slug: 'omarchy-taskbar',
    name: 'omarchy-taskbar',
    tagline: 'Pinned app icons for the Omarchy bar — click to launch, click again to focus.',
    blurb:
      'A bar-widget plugin for the Omarchy 4 Wayland shell: pinned app icons with running-state indicators, left click to launch or focus, middle click for a new instance, right click for actions. Apps are pinned and unpinned from the bar itself, so nobody has to learn what a window class is to use it.',
    year: '2026',
    mtime: 'Sep  1  2026',
    tags: ['desktop'],
    stack: ['QML', 'Qt Quick', 'JavaScript', 'Hyprland', 'Wayland', 'Omarchy'],
    links: [
      { label: 'source', href: 'https://github.com/joeyvigil/omarchy-taskbar', kind: 'source' },
    ],
    highlights: [
      'Pinning through the `+` also works out how to recognise that app\'s windows — `StartupWMClass` where a desktop entry declares one, and a URL-derived pattern for Omarchy web apps, which Chromium reports under classes like `chrome-discord.com__channels_@me-Default`.',
      'The whole mouse grammar a taskbar is expected to have: launch or focus, re-click to cycle that app\'s windows, middle click for a new instance, right click for reorder and unpin.',
      'Settings live inline on the widget\'s entry in `shell.json` and hot-reload on save. The bar UI writes to that same place, so there is one source of truth rather than a config file racing a GUI.',
      'Two traps in the plugin host, written down in the repo so the next person does not lose an evening: settings arrays come back as `QVariantList` and fail `Array.isArray` — dropping every pin at cold start while working perfectly under hot-reload — and `omarchy bar set --json` splits arguments on commas, so pins are persisted in-process instead.',
    ],
    languages: { QML: 18472, JavaScript: 8696, Shell: 1152 },
  },
  {
    slug: 'dionysus-theme',
    name: 'omarchy-dionysus-theme',
    tagline: 'A neon-cyan desktop theme, ported from a Hyprland rice.',
    blurb:
      'A One Dark / Nord hybrid keyed on a pale neon cyan, derived from the dionysus Hyprland rice and carried into every surface Omarchy themes — terminal, bar, menus, lock screen, btop, Helix, Neovim, and VS Code — with five matching backgrounds. One `omarchy theme install` and the whole desktop moves at once.',
    year: '2026',
    mtime: 'Aug 31  2026',
    tags: ['desktop'],
    stack: ['Omarchy', 'Hyprland', 'TOML', 'Lua', 'Neovim'],
    links: [
      {
        label: 'source',
        href: 'https://github.com/joeyvigil/omarchy-dionysus-theme',
        kind: 'source',
      },
    ],
    highlights: [
      'One palette applied across a dozen unrelated config formats, which is the difference between a themed desktop and a desktop that nearly matches.',
      'Submitted upstream to the Omarchy site and to the awesome-omarchy theme list.',
    ],
  },
  {
    slug: 'cfish',
    name: 'cfish',
    tagline: 'A terminal aquarium, in the spirit of cmatrix and cbonsai.',
    blurb:
      'Fish of assorted species, sizes, and colors swim across your terminal, trailing bubbles and a wake that drifts upward and fades out. Written in C against ncurses, with a man page, a Makefile that installs per-user or system-wide, and AUR packages for both the tagged release and the tip of main.',
    year: '2026',
    mtime: 'Aug 13  2026',
    tags: ['terminal'],
    stack: ['C', 'ncurses', 'Make', 'AUR'],
    links: [
      { label: 'source', href: 'https://github.com/joeyvigil/cfish', kind: 'source' },
      { label: 'AUR package', href: 'https://aur.archlinux.org/packages/cfish', kind: 'aur' },
    ],
    highlights: [
      'Written in C on ncurses — species, sizes, colors, bubble trails, and a fading wake.',
      'Ships `cfish` and `cfish-git` to the AUR, plus a man page and a `PREFIX=`-aware Makefile.',
      'The README talks you out of installing it as `fish`, because shadowing the fish shell on your PATH is a bad afternoon.',
    ],
    languages: { C: 16606, Shell: 3401, Roff: 2641, Makefile: 1144 },
  },
  {
    slug: 'cnovel',
    name: 'cnovel',
    tagline: 'A screensaver that writes a novel at the cadence of a human typist.',
    blurb:
      'Text arrives one keystroke at a time the way a person actually types — in bursts, with pauses where a writer would pause, and with the occasional typo backspaced away and typed again. The book ships as a generated header checked into the repo, so the build needs no network.',
    year: '2026',
    mtime: 'Aug  7  2026',
    tags: ['terminal'],
    stack: ['C', 'ncurses', 'Make'],
    links: [{ label: 'source', href: 'https://github.com/joeyvigil/cnovel', kind: 'source' }],
    highlights: [
      'A typing model with burst timing, sentence-boundary pauses, and self-corrected typos — the details that make it read as a person rather than a printer.',
      'The corpus is compiled in as a generated header: reproducible, offline, no runtime fetch.',
      'Same treatment as cfish — man page, and a Makefile that installs system-wide or per-user.',
    ],
    languages: { C: 646585, Roff: 5425, Shell: 4042, Python: 3180, Makefile: 1273 },
  },
  {
    slug: 'sql-to-rest',
    name: 'sql-to-rest',
    tagline: 'Paste CREATE TABLE, get back a runnable FastAPI app.',
    blurb:
      'A browser tool that parses SQL DDL and emits a complete FastAPI project — SQLAlchemy models, Pydantic schemas, and a CRUD router per table — previewable as a file tree and downloadable as a zip. Entirely client-side: the parser and the code generator both run in your tab.',
    year: '2026',
    mtime: 'Jun 13  2026',
    tags: ['web', 'full-stack'],
    stack: ['TypeScript', 'React', 'Vite', 'CodeMirror', 'JSZip'],
    links: [
      { label: 'live demo', href: 'https://joeyvigil.github.io/sql-to-rest/', kind: 'live' },
      { label: 'source', href: 'https://github.com/joeyvigil/sql-to-rest', kind: 'source' },
    ],
    highlights: [
      'A pragmatic DDL parser covering MySQL, PostgreSQL, and SQLite dialects — primary keys, NOT NULL, UNIQUE, defaults, AUTO_INCREMENT/SERIAL, and inline or table-level foreign keys.',
      'Foreign keys become real SQLAlchemy relationships, and the parsed schema also renders as an ER diagram.',
      'Generation options that actually change the output: target dialect, sync or async SQLAlchemy (correct driver, engine, session, and handlers for each), optional pagination envelope, Dockerfile plus compose, and a pytest smoke suite.',
    ],
    languages: { TypeScript: 71773, CSS: 9323, JavaScript: 781, HTML: 307 },
  },
  {
    slug: 'latex-editor',
    name: 'latex-editor',
    tagline: "An in-browser LaTeX editor for people who don't know LaTeX.",
    blurb:
      'Three columns: a clickable palette of building blocks and 50+ math symbols on the left, a syntax-highlighted editor in the middle, a live render on the right. Nothing to install and no backend — including the real pdfLaTeX compile, which runs in the tab via WebAssembly.',
    year: '2026',
    mtime: 'Jul  8  2026',
    tags: ['web'],
    stack: ['React', 'Vite', 'WebAssembly', 'KaTeX', 'latex.js', 'GitHub Actions'],
    links: [
      { label: 'live demo', href: 'https://joeyvigil.github.io/latex-editor/', kind: 'live' },
      { label: 'source', href: 'https://github.com/joeyvigil/latex-editor', kind: 'source' },
    ],
    highlights: [
      'Live preview via latex.js for document structure and KaTeX for math, plus a genuine full-fidelity pdfLaTeX compile through BusyTeX — TeX Live in WebAssembly, no server.',
      'The ~121 MB TeX distribution is not committed: the deploy workflow downloads it, prunes the heavier package tiers, and caches it between runs so only the first build pays.',
      'Cursor-aware insertion — the editor knows whether you are inside math mode and inserts accordingly.',
    ],
    languages: { JavaScript: 44345, CSS: 12051, HTML: 393 },
  },
  {
    slug: 'ducky',
    name: 'ducky-tech-interview',
    tagline: 'Rubber-duck interview practice: answer out loud, get graded.',
    blurb:
      'Mock technical interviews the way they actually happen — the question is read aloud, you answer out loud, and your spoken answer is transcribed and graded against a rubric by a local LLM. No accounts, no telemetry, and every graded attempt saved locally.',
    year: '2026',
    mtime: 'Jul 20  2026',
    tags: ['ai', 'full-stack'],
    stack: ['FastAPI', 'Ollama', 'SQLite', 'React', 'Vite', 'Web Speech API'],
    links: [
      { label: 'source', href: 'https://github.com/joeyvigil/ducky-tech-interview', kind: 'source' },
    ],
    highlights: [
      'SpeechSynthesis reads the question, the Web Speech API transcribes the answer — the loop stays spoken end to end, which is the part candidates never practise.',
      'The API serves question text only; rubrics and model answers stay server-side, so the client cannot read the answer key.',
      'Grading runs against a local Ollama model, so nothing about your worst interview answer leaves the machine.',
    ],
    languages: { Python: 367576, JavaScript: 17075, CSS: 11169, HTML: 654 },
  },
  {
    slug: 'dnd-tracker',
    name: 'D&D Initiative Tracker',
    tagline: 'AI-generated characters and semantic encounter search for the DM screen.',
    blurb:
      'A full stack initiative tracker for tabletop combat: build encounters, add characters, roll initiative automatically, and use an LLM to generate characters or query the party in natural language against a vector store. Containerized with Docker and deployed on GCP.',
    year: '2026',
    mtime: 'Feb 28  2026',
    tags: ['ai', 'full-stack'],
    stack: [
      'Python',
      'FastAPI',
      'LangChain',
      'LangGraph',
      'Ollama',
      'VectorDB',
      'Vertex AI',
      'GCP',
      'Docker',
      'React',
    ],
    links: [],
    highlights: [
      'Semantic search over characters and encounters backed by a vector database, so "the one with the greataxe" is a workable query.',
      'LLM-driven character generation wired through LangChain and LangGraph.',
      'Containerized with Docker and deployed to GCP with Vertex AI.',
    ],
    note: 'Capstone · private repo',
  },
  {
    slug: 'super-chess',
    name: 'super-chess',
    tagline: 'A chess engine that runs entirely in the browser.',
    blurb:
      'No backend, no engine binary, no API calls — just alpha-beta search with quiescence and piece-square tables, written in TypeScript and running in the tab. Drag a piece and it answers.',
    year: '2026',
    mtime: 'Jun  9  2026',
    tags: ['web', 'games'],
    stack: ['TypeScript', 'React', 'Vite', 'chess.js'],
    links: [
      { label: 'play it', href: 'https://joeyvigil.github.io/super-chess/', kind: 'live' },
      { label: 'source', href: 'https://github.com/joeyvigil/super-chess', kind: 'source' },
    ],
    highlights: [
      'Hand-written alpha-beta search with quiescence extension, so it stops hanging pieces at the horizon.',
      'Piece-square tables and a separate evaluation module — the engine is four files and readable end to end.',
    ],
    languages: { TypeScript: 8543, CSS: 919, JavaScript: 591, HTML: 363 },
  },
  {
    slug: 'joey-bot',
    name: 'joey-bot',
    tagline: 'A discord.py slash-command bot — games, live polls, trivia, API toys.',
    blurb:
      'Forty-odd slash commands across games, text mangling, and API lookups, including button-driven polls and playable tic-tac-toe. Requires no privileged intents, runs in a container, and lives on Fly.io.',
    year: '2026',
    mtime: 'Jun 16  2026',
    tags: ['web'],
    stack: ['Python', 'discord.py', 'Docker', 'Fly.io'],
    links: [
      {
        label: 'invite it',
        href: 'https://discord.com/oauth2/authorize?client_id=1516042370439839784',
        kind: 'invite',
      },
      { label: 'source', href: 'https://github.com/joeyvigil/discord-bot', kind: 'source' },
    ],
    highlights: [
      'Interactive components done properly — live button polls and multiplayer tic-tac-toe held together by Discord views.',
      'Deliberately intent-free: nothing it does requires privileged gateway intents, so any server can add it.',
      'Dockerized and deployed on Fly.io.',
    ],
    languages: { Python: 97836, Dockerfile: 487 },
  },
  {
    slug: 'k3yb0rg',
    name: 'k3yb0rg',
    tagline: 'A 3D-printed, hand-wired 49-key mechanical keyboard running QMK.',
    blurb:
      'An ergo board you print, wire, and flash yourself — four printed parts, 49 switches and diodes, and a Pro Micro. The repo is the STLs plus a build guide that explains the parts people get stuck on rather than just listing steps.',
    year: '2025',
    mtime: 'Jun 24  2026',
    tags: ['hardware'],
    stars: 6,
    stack: ['QMK', 'ATmega32U4', 'CAD', '3D printing', 'Soldering'],
    links: [{ label: 'source', href: 'https://github.com/joeyvigil/k3yb0rg', kind: 'source' }],
    highlights: [
      'The guide explains the matrix before the steps: 49 keys scanned as 5 rows × 12 columns is 17 signal wires, not 49, and once that clicks the wiring is obvious.',
      'Four printed parts, a documented BOM, and QMK firmware, so the layout and layers stay yours.',
    ],
  },
  {
    slug: 'squeakincgames',
    name: 'squeakincgames.com',
    tagline: 'The site for squeak inc. Games — a tabletop studio.',
    blurb:
      'The digital home for a board game company: the catalogue, the design blog, resources for other designers, and the funnel to a live Kickstarter for the flagship game.',
    year: '2023',
    mtime: 'Aug  1  2026',
    tags: ['web', 'games'],
    stars: 1,
    stack: ['HTML5', 'Bootstrap 5', 'CSS3', 'JavaScript'],
    links: [
      { label: 'squeakincgames.com', href: 'https://squeakincgames.com/', kind: 'live' },
      { label: 'source', href: 'https://github.com/joeyvigil/squeakincgames', kind: 'source' },
    ],
    highlights: [
      'A full marketing site — game catalogue, blog, FAQ, and community links — kept live and maintained since 2023.',
      'Backs a real product line, including a Kickstarter campaign for the flagship game.',
    ],
  },
];

export const featured = projects.filter((p) => p.featured);
export const rest = projects.filter((p) => !p.featured);
