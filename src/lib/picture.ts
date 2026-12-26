// Pictures the tutor draws itself, as SVG in its message. The app gives them
// a default style, so they look alike and suit light and dark, and anything
// the tutor sets on a shape wins over it. The tutor reads the same
// stylesheet in its instructions (picture-style.ts).
//
// Each is drawn as an <img>, where the browser runs no scripts and loads
// nothing from outside. An image can't see the page's colors, so there are
// two, and app.css shows the one for the current theme.
import { COLORS, STYLE } from './picture-style'

// In SVG a stylesheet beats an attribute (fill="red"), so the tutor's
// attributes move into style="", which beats the stylesheet.
const SET = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-size', 'font-family', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'letter-spacing']
const PX = new Set(['font-size', 'letter-spacing'])

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const drawn = new Map<string, string>() // a reply is drawn again with every piece that streams in

export function picture(src: string): string {
  const had = drawn.get(src)
  if (had !== undefined) return had
  // The HTML parser forgives what an image wouldn't (a bare &, no xmlns).
  const svg = new DOMParser().parseFromString(src, 'text/html').querySelector('svg')
  let html = ''
  if (svg) {
    for (const el of [svg, ...svg.querySelectorAll('*')]) {
      const own = SET.flatMap((name) => {
        const v = el.getAttribute(name)
        if (v === null) return []
        el.removeAttribute(name)
        return `${name}: ${PX.has(name) && /^[\d.]+$/.test(v.trim()) ? `${v.trim()}px` : v}`
      })
      if (own.length) el.setAttribute('style', [...own, el.getAttribute('style') ?? ''].filter(Boolean).join('; '))
    }
    const size = ['width', 'height'].map((k) => parseFloat(svg.getAttribute(k) ?? ''))
    if (!svg.getAttribute('viewBox') && size.every((n) => n > 0)) svg.setAttribute('viewBox', `0 0 ${size.join(' ')}`)
    const box = (svg.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number)
    const [w, h] = box.length === 4 && box[2] > 0 && box[3] > 0 ? box.slice(2) : [320, 200]
    svg.setAttribute('width', String(w))
    svg.setAttribute('height', String(h))
    const alt = esc(svg.querySelector('title')?.textContent?.trim() || 'A picture')
    const style = svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'style')
    svg.prepend(style)
    html = [0, 1]
      .map((dark) => {
        const vars = Object.entries(COLORS).map(([name, c]) => `--${name}: ${c[dark]};`).join(' ')
        style.textContent = `svg { ${vars} }\n${STYLE}`
        const file = new XMLSerializer().serializeToString(svg)
        return `<img class="pic ${dark ? 'on-dark' : 'on-light'}" alt="${alt}" width="${w}" height="${h}" src="data:image/svg+xml,${encodeURIComponent(file)}">`
      })
      .join('')
  }
  if (drawn.size > 200) drawn.clear()
  drawn.set(src, html)
  return html
}
