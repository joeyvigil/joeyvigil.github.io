import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { profile } from '../data/site.ts';
import type { ThemeId } from '../data/themes.ts';
import { completions, resolve, type CommandContext } from '../lib/commands.tsx';
import { useScrollLock } from '../lib/hooks.ts';
import type { SectionId } from '../types.ts';

interface Line {
  id: number;
  node: ReactNode;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: SectionId) => void;
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
  crt: boolean;
  setCrt: (v: boolean) => void;
}

let uid = 0;
const nextId = () => ++uid;

const BANNER: ReactNode[] = [
  <span className="text-accent">
    {profile.handle}@{profile.host} — an actual shell, not a picture of one
  </span>,
  <span className="text-faint">
    Type <span className="text-green">help</span> for commands, <span className="text-green">Tab</span> to
    complete, <span className="text-green">Esc</span> or <span className="text-green">Ctrl+`</span> to
    drop it back up.
  </span>,
];

export function Terminal({ open, onClose, onNavigate, theme, setTheme, crt, setCrt }: Props) {
  const [lines, setLines] = useState<Line[]>(() =>
    BANNER.map((node) => ({ id: nextId(), node })),
  );
  const [value, setValue] = useState('');
  const [caret, setCaret] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [histIndex, setHistIndex] = useState(-1);
  const [cwd, setCwd] = useState('~');

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stash = useRef('');

  useScrollLock(open);

  const push = useCallback((nodes: ReactNode[]) => {
    setLines((prev) => [...prev, ...nodes.map((node) => ({ id: nextId(), node }))]);
  }, []);

  /* keep the view pinned to the prompt */
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, open]);

  /* focus on open */
  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 60);
  }, [open]);

  const syncCaret = useCallback(() => {
    const el = inputRef.current;
    if (el) setCaret(el.selectionStart ?? el.value.length);
  }, []);

  const ctx: CommandContext = {
    navigate: (id) => {
      onNavigate(id);
      onClose();
    },
    theme,
    setTheme,
    crt,
    setCrt,
    clear: () => setLines([]),
    close: onClose,
    history,
    cwd,
    setCwd,
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input = value;
    const echo: ReactNode = (
      <span>
        <span className="text-green">
          {profile.handle}@{profile.host}
        </span>
        <span className="text-faint">:</span>
        <span className="text-blue">{cwd}</span>
        <span className="text-accent">$ </span>
        <span className="text-fg">{input}</span>
      </span>
    );

    setValue('');
    setCaret(0);
    setHistIndex(-1);

    if (!input.trim()) {
      push([echo]);
      return;
    }

    setHistory((prev) => [...prev, input.trim()]);

    const { command, name, args } = resolve(input);

    if (!command) {
      push([
        echo,
        <span className="text-red">
          bash: {name}: command not found
        </span>,
        <span className="text-faint">
          Try <span className="text-green">help</span>.
        </span>,
      ]);
      return;
    }

    // `clear` wipes the buffer, so the echo must not be re-added after it runs.
    const wipes = command.name === 'clear';
    if (!wipes) push([echo]);
    const output = command.run(args, ctx);
    if (output?.length) push(output);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const options = completions(value, ctx);
      if (options.length === 0) return;
      const parts = value.split(/\s+/);
      if (options.length === 1) {
        parts[parts.length - 1] = options[0]!;
        const next = parts.join(' ') + ' ';
        setValue(next);
        setCaret(next.length);
      } else {
        push([
          <span className="text-faint">
            {options.join('   ')}
          </span>,
        ]);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      if (histIndex === -1) stash.current = value;
      const next = histIndex === -1 ? history.length - 1 : Math.max(0, histIndex - 1);
      setHistIndex(next);
      setValue(history[next] ?? '');
      setCaret((history[next] ?? '').length);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIndex === -1) return;
      const next = histIndex + 1;
      if (next >= history.length) {
        setHistIndex(-1);
        setValue(stash.current);
        setCaret(stash.current.length);
      } else {
        setHistIndex(next);
        setValue(history[next] ?? '');
        setCaret((history[next] ?? '').length);
      }
      return;
    }

    if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      setLines([]);
      return;
    }

    if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
      e.preventDefault();
      setValue('');
      setCaret(0);
      return;
    }

    if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
      // Only hijack Ctrl+C when there is nothing selected to copy.
      if (window.getSelection()?.toString()) return;
      e.preventDefault();
      push([
        <span>
          <span className="text-green">
            {profile.handle}@{profile.host}
          </span>
          <span className="text-faint">:</span>
          <span className="text-blue">{cwd}</span>
          <span className="text-accent">$ </span>
          <span className="text-fg">{value}</span>
          <span className="text-red">^C</span>
        </span>,
      ]);
      setValue('');
      setCaret(0);
      return;
    }

    window.setTimeout(syncCaret, 0);
  };

  return (
    <>
      {/* Click-away. Stops below the bar, so the status bar stays live while
          the console is down — the way a layer-shell bar keeps its zone. */}
      <div
        aria-hidden
        onMouseDown={onClose}
        className={`no-print fixed inset-x-0 bottom-0 top-[var(--bar-h)] z-30 bg-bg/50 backdrop-blur-[2px] transition-opacity duration-200 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* The console itself: full-bleed, hinged on the top edge, and parked
          behind the bar when closed. Kept mounted so it slides both ways;
          `inert` is what actually takes it out of reach. */}
      <div
        role="dialog"
        aria-label="Interactive terminal"
        inert={!open}
        className={`no-print fixed inset-x-0 top-[var(--bar-h)] z-40 flex h-[min(58dvh,30rem)] flex-col overflow-hidden bg-panel/95 shadow-[0_28px_60px_-30px_rgb(0_0_0/0.9)] backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? 'translate-y-0' : '-translate-y-[calc(100%+var(--bar-h))]'
        }`}
      >
        <div
          ref={scrollRef}
          onMouseUp={() => {
            if (!window.getSelection()?.toString()) inputRef.current?.focus();
          }}
          className="flex-1 overflow-y-auto overflow-x-hidden"
        >
          {/* Lined up with the bar's container, so the console text starts
              under the workspace pills rather than at the window edge. Text
              stacks up off the bottom edge the way a game console does, rather
              than leaving a void under a couple of lines. */}
          <div className="mx-auto flex min-h-full w-full max-w-[1600px] flex-col justify-end px-3 py-3 text-[12.5px] leading-relaxed sm:px-4 sm:text-[13px]">
            <div role="log" aria-live="polite" aria-atomic="false">
              {lines.map((line) => (
                <div key={line.id} className="whitespace-pre-wrap break-words">
                  {line.node}
                </div>
              ))}
            </div>

            <form onSubmit={submit} className="mt-1 flex items-baseline gap-0">
              <label htmlFor="term-input" className="shrink-0 whitespace-nowrap">
                <span className="text-green">
                  {profile.handle}@{profile.host}
                </span>
                <span className="text-faint">:</span>
                <span className="text-blue">{cwd}</span>
                <span className="text-accent">$&nbsp;</span>
              </label>

              <div className="relative min-w-0 flex-1">
                <span aria-hidden className="block whitespace-pre-wrap break-words text-fg">
                  {value.slice(0, caret)}
                  <span className="caret-cell">{value[caret] ?? ' '}</span>
                  {value.slice(caret + 1)}
                </span>
                <input
                  id="term-input"
                  ref={inputRef}
                  value={value}
                  onChange={(e) => {
                    setValue(e.target.value);
                    setCaret(e.target.selectionStart ?? e.target.value.length);
                  }}
                  onKeyDown={onKeyDown}
                  onKeyUp={syncCaret}
                  onClick={syncCaret}
                  onSelect={syncCaret}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  aria-label="Terminal input"
                  className="absolute inset-0 w-full bg-transparent text-transparent caret-transparent outline-none"
                />
              </div>
            </form>
          </div>
        </div>

        {/* A statusline rather than a titlebar — the window is hinged on the
            top edge, so its chrome belongs on the bottom one. */}
        <div className="flex shrink-0 items-center gap-px border-t border-line bg-inset text-[11px] font-bold">
          <span className="bg-accent px-3 py-1 text-bg">bash</span>
          <span className="hidden bg-line px-3 py-1 text-dim sm:inline">
            {profile.handle}@{profile.host}
          </span>
          <span className="px-3 py-1 text-faint">{cwd}</span>
          <span className="ml-auto hidden px-3 py-1 text-faint md:inline">
            {history.length} in history · ctrl+` toggles
          </span>
          <button
            type="button"
            onClick={onClose}
            className="bg-line px-3 py-1 text-dim transition-colors hover:bg-red/20 hover:text-red max-md:ml-auto"
            aria-label="Close terminal"
          >
            esc ✕
          </button>
        </div>

        {/* Hyprland's active-border gradient, on the one edge that shows. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-accent via-magenta to-cyan"
        />
      </div>
    </>
  );
}
