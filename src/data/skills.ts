import type { PackageGroup } from '../types.ts';

/**
 * Rendered as `pacman -Q`. Following pacman's own semantics, `explicit: true`
 * marks a package that was installed on purpose — the things I reach for by
 * default — as opposed to the ones that came along as dependencies.
 */
export const packageGroups: PackageGroup[] = [
  {
    repo: 'core',
    blurb: 'the backend, and most of what I write',
    packages: [
      { name: 'python', desc: 'the default answer', explicit: true },
      { name: 'fastapi', desc: 'async APIs, typed end to end', explicit: true },
      { name: 'pydantic', desc: 'validation at the boundary', explicit: true },
      { name: 'flask', desc: 'application factory, blueprints, JWT', explicit: true },
      { name: 'sqlalchemy', desc: 'ORM + Alembic migrations', explicit: true },
      { name: 'pytest', desc: 'the suite that gates the deploy', explicit: true },
      { name: 'uvicorn', desc: 'ASGI in front of it all' },
      { name: 'c', desc: 'ncurses TUIs and small fast things' },
    ],
  },
  {
    repo: 'web',
    blurb: 'front ends, web and native',
    packages: [
      { name: 'react', desc: 'hooks, composition, no framework religion', explicit: true },
      { name: 'typescript', desc: 'strict mode, no implicit any', explicit: true },
      { name: 'javascript', desc: 'ES2022+, the DOM without a library', explicit: true },
      { name: 'vite', desc: 'dev server and build', explicit: true },
      { name: 'tailwindcss', desc: 'design tokens, not utility soup', explicit: true },
      { name: 'react-native', desc: 'Expo, iOS + Android from one API' },
      { name: 'html5-css3', desc: 'semantics, flexbox, grid, a11y' },
      { name: 'bootstrap', desc: 'when the brief says "ship it today"' },
      { name: 'mui', desc: 'component systems' },
    ],
  },
  {
    repo: 'genai',
    blurb: 'LLM systems that do something useful',
    packages: [
      { name: 'langchain', desc: 'chains, tools, structured output', explicit: true },
      { name: 'langgraph', desc: 'agent graphs with real state', explicit: true },
      { name: 'rag', desc: 'chunking, embeddings, retrieval, eval', explicit: true },
      { name: 'ollama', desc: 'local models, nothing leaves the box', explicit: true },
      { name: 'chromadb', desc: 'vector store + similarity search', explicit: true },
      { name: 'vertex-ai', desc: 'managed models on GCP' },
      { name: 'bert-ner', desc: 'entity extraction and query routing' },
      { name: 'claude-code', desc: 'paired on the CLI, all day' },
    ],
  },
  {
    repo: 'data',
    blurb: 'where the state lives',
    packages: [
      { name: 'postgresql', desc: 'the production default', explicit: true },
      { name: 'sql', desc: 'joins, indexes, query plans', explicit: true },
      { name: 'sqlite', desc: 'tests, local, and small deploys' },
      { name: 'mysql', desc: 'when inherited' },
      { name: 'alembic', desc: 'migrations that run forward and back' },
      { name: 'postman', desc: 'API contracts and collections' },
    ],
  },
  {
    repo: 'cloud',
    blurb: 'shipping and keeping it up',
    packages: [
      { name: 'docker', desc: 'multi-stage builds, compose', explicit: true },
      { name: 'github-actions', desc: 'test, build, deploy on push', explicit: true },
      { name: 'aws', desc: 'EC2, S3, RDS, IAM, CloudWatch', explicit: true },
      { name: 'gcp', desc: 'Cloud Run, Vertex AI' },
      { name: 'render', desc: 'blueprints, auto-deploy from git' },
      { name: 'cloudflare', desc: 'Pages, R2, DNS' },
      { name: 'vercel', desc: 'preview deploys' },
      { name: 'fly-io', desc: 'containers close to users' },
      { name: 'neon', desc: 'serverless Postgres' },
    ],
  },
  {
    repo: 'tools',
    blurb: 'the desk itself',
    packages: [
      { name: 'arch-linux', desc: 'daily driver — yes, btw', explicit: true },
      { name: 'git', desc: 'rebase, bisect, worktrees', explicit: true },
      { name: 'neovim', desc: 'the editor', explicit: true },
      { name: 'bash', desc: 'scripts that outlive the ticket', explicit: true },
      { name: 'hyprland', desc: 'tiling Wayland compositor' },
      { name: 'qml', desc: 'Qt Quick widgets for the Wayland bar' },
      { name: 'makepkg-aur', desc: 'PKGBUILDs and publishing' },
      { name: 'jira-servicenow', desc: 'incidents, sprints, SLAs' },
    ],
  },
  {
    repo: 'legacy',
    blurb: 'the 2021 JVM stack — still readable, still shippable',
    packages: [
      { name: 'java', desc: 'OOP, collections, streams' },
      { name: 'spring-boot', desc: 'REST controllers, Spring Data JPA' },
      { name: 'angular', desc: 'components, services, RxJS' },
      { name: 'hibernate', desc: 'entities and mappings' },
      { name: 'maven-junit', desc: 'build and test' },
    ],
  },
  {
    repo: 'hardware',
    blurb: "what the master's degree was actually about",
    packages: [
      { name: 'solidworks', desc: 'parts, assemblies, drawings' },
      { name: 'arduino', desc: 'embedded C, sensors, actuators' },
      { name: 'qmk', desc: 'keyboard firmware on ATmega32U4' },
      { name: 'plc-ladder-logic', desc: 'industrial control' },
      { name: 'matlab-labview', desc: 'modelling and instrumentation' },
      { name: 'autocad', desc: 'drafting' },
      { name: '3d-printing', desc: 'FDM, tolerances, iteration' },
    ],
  },
];

export const totalPackages = packageGroups.reduce((n, g) => n + g.packages.length, 0);
