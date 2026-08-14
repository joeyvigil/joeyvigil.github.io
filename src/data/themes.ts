export const themes = [
  { id: 'arch', name: 'arch', note: 'the default — Arch blue on near-black' },
  { id: 'tokyo-night', name: 'tokyo-night', note: 'the one everyone recognises' },
  { id: 'catppuccin', name: 'catppuccin', note: 'mocha' },
  { id: 'gruvbox', name: 'gruvbox', note: 'dark, hard contrast' },
  { id: 'nord', name: 'nord', note: 'cold and quiet' },
  { id: 'rose-pine', name: 'rose-pine', note: 'soho vibes' },
  { id: 'everforest', name: 'everforest', note: 'green and soft on the eyes' },
  { id: 'matte-black', name: 'matte-black', note: 'omarchy signature' },
  { id: 'latte', name: 'latte', note: 'the light one, for daylight' },
] as const;

export type ThemeId = (typeof themes)[number]['id'];

export const defaultTheme: ThemeId = 'arch';

export const themeIds = themes.map((t) => t.id) as readonly ThemeId[];

export function isThemeId(value: string): value is ThemeId {
  return (themeIds as readonly string[]).includes(value);
}
