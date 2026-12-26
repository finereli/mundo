// The default style of the tutor's own pictures: picture.ts puts it in every
// one, and the tutor reads it in its instructions (widgets.ts, picture).

// Name: light, dark, what it's for. The first four follow app.css.
export const COLORS: Record<string, [string, string, string]> = {
  ink: ['#23262b', '#e6e3dc', 'text and lines'],
  muted: ['#686c73', '#9a9da3', 'quiet text and guides'],
  accent: ['#2c5ea8', '#6f9ee0', "what you're talking about"],
  'accent-soft': ['#d5e1f3', '#233a58', 'its fill'],
  second: ['#a85a14', '#e0a05c', 'what you compare it with'],
  'second-soft': ['#f6e0c8', '#4a331b', 'its fill'],
  paper: ['#fffdf8', '#1c2127', 'the background'],
}

// The settings are on the svg and the classes, and shapes inherit them, so a
// class or a fill on a <g> reaches everything in it.
export const STYLE = `svg { fill: none; stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; font: 15px system-ui, sans-serif; }
.hi { stroke: var(--accent); fill: var(--accent-soft); }
.second { stroke: var(--second); fill: var(--second-soft); }
.faint { stroke: var(--muted); stroke-width: 1; opacity: 0.5; }
.dash { stroke-dasharray: 5 5; }
line, polyline { fill: none; }
text { fill: var(--ink); text-anchor: middle; dominant-baseline: central; }
text.hi { fill: var(--accent); font-weight: 600; }
text.second { fill: var(--second); font-weight: 600; }
text.faint { fill: var(--muted); opacity: 1; font-size: 13px; }
text, text.hi, text.second, text.faint { stroke: none; }`

export const COLOR_DOCS = Object.entries(COLORS)
  .map(([name, [, , what]]) => `--${name} (${what})`)
  .join(', ')
