/** The five colours a control is drawn with, as an object, for apps that switch them at run time. */
export interface Theme {
  name?: string
  ink: string
  surface: string
  accent: string
  onAccent: string
  /** Quiet fills. Worked out from the accent if left out. */
  soft?: string
  /** What the control sits on. Not used by the controls themselves. */
  ground?: string
}

export const themes = {
  picnic: { name: 'Picnic', ink: '#3a1712', surface: '#ffffff', accent: '#d8382b', onAccent: '#ffffff', ground: '#ffe3d6' },
  pond: { name: 'Pond', ink: '#0d2b2a', surface: '#f6fffb', accent: '#0f766e', onAccent: '#ffffff', ground: '#bfe6dc' },
  arcade: { name: 'Arcade', ink: '#f7f3ff', surface: '#2a1b52', accent: '#ff5fa2', onAccent: '#23093b', ground: '#170d33' },
  terminal: { name: 'Terminal', ink: '#c8f7c5', surface: '#12210f', accent: '#5be36a', onAccent: '#06200a', ground: '#070d06' },
  office: { name: 'Office', ink: '#1b2432', surface: '#ffffff', accent: '#2458c6', onAccent: '#ffffff', ground: '#e8edf4' },
} satisfies Record<string, Theme>

/** CSS for a `style` attribute on any parent: `<div style={themeStyle(themes.pond)}>`. */
export const themeStyle = (t: Theme) =>
  [
    `--tk-ink:${t.ink}`, `--tk-surface:${t.surface}`, `--tk-accent:${t.accent}`, `--tk-on-accent:${t.onAccent}`, `--tk-accent-line:${t.accent}`,
    `--tk-soft:${t.soft ?? `color-mix(in oklab, ${t.accent} 24%, ${t.surface})`}`,
  ].join(';')
