// Draws the snow once and saves it as a constant: node make-snow.mjs
// Nothing here runs in Claude Code. Change the numbers, run it, and reload the mod.
import { writeFileSync } from 'node:fs'
const out = new URL('hooks/snow.ts', import.meta.url)
let s = 20261222
const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
const r1 = n => Math.round(n * 10) / 10

// A crystal is one arm turned six times, drawn in a circle of radius 10.
const point = (x, y, a) => `${r1(x * Math.cos(a) - y * Math.sin(a))} ${r1(x * Math.sin(a) + y * Math.cos(a))}`
const crystal = ({ twigs, core = 0, between = 0 }) => {
  let d = ''
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    d += `M${point(0, core ? -core : 0, a)}L${point(0, -10, a)}`
    for (const [at, len] of twigs) {
      const x = len * Math.sin(Math.PI / 3), y = -at - len * Math.cos(Math.PI / 3)
      d += `M${point(-x, y, a)}L${point(0, -at, a)}L${point(x, y, a)}`
    }
    if (between) d += `M${point(0, core ? -core : 0, a + Math.PI / 6)}L${point(0, -between, a + Math.PI / 6)}`
  }
  if (core) d += 'M' + Array.from({ length: 6 }, (_, i) => point(0, -core, (i * Math.PI) / 3)).join('L') + 'Z'
  return d
}
const shapes = {
  p: { d: crystal({ twigs: [[5.4, 3.4]] }), w: 1.15 }, // plain, for the small ones
  q: { d: crystal({ twigs: [[3.4, 2.6], [6.2, 3]] }), w: 1 }, // fern
  r: { d: crystal({ twigs: [[6, 3.2]], core: 3 }), w: 1 }, // hexagon in the middle
  t: { d: crystal({ twigs: [[4.9, 3], [7.6, 1.9]], between: 2.6 }), w: 0.9 }, // star
}

// Six ways to fall: how far it sways, how often, and how much it turns.
const falls = { a: [16, 1, 200], b: [-22, 1.5, -150], c: [20, 1, -240], d: [-14, 1, 130], e: [24, 1.5, 260], g: [-18, 1, -180] }
const N = 12
const frames = Object.entries(falls).map(([name, [sway, waves, turn]]) => `@keyframes ${name}{` + Array.from({ length: N + 1 }, (_, i) => {
  const t = i / N
  return `${r1(t * 100)}%{transform:translate(${r1(Math.sin(t * Math.PI * 2 * waves) * sway)}px,${r1(-30 + 1060 * t)}px) rotate(${Math.round(turn * t)}deg)}`
}).join('') + '}').join('\n')

const layers = [
  { n: 18, from: 5.5, to: 7, slow: 72, fast: 58, op: 0.55, dim: 0.45, kinds: ['p'] },
  { n: 14, from: 7.5, to: 9.5, slow: 56, fast: 46, op: 0.7, dim: 0.32, kinds: ['q', 'r', 't'] },
  { n: 8, from: 10.5, to: 13, slow: 44, fast: 36, op: 0.8, dim: 0.25, kinds: ['t', 'q', 'r'] },
]
// The column the text sits in, with the sidebar open or closed. Flakes there are faint, with a
// soft edge. Each flake keeps one strength, so the dimming costs nothing while it snows.
const TEXT = { from: 450, to: 1330, edge: 90 }
const behindText = x => {
  const outside = Math.max(TEXT.from - x, x - TEXT.to, 0)
  const t = Math.min(outside / TEXT.edge, 1)
  return 1 - t * t * (3 - 2 * t)
}
const names = Object.keys(falls)
const flakes = []
for (const [l, { n, from, to, slow, fast, op, dim, kinds }] of layers.entries()) {
  for (let k = 0; k < n; k++) {
    const x = r1(((k + 0.15 + rnd() * 0.7) / n) * 1600)
    const near = rnd()
    const scale = Math.round((from + (to - from) * near) * 10) / 100
    const dur = Math.round(slow - (slow - fast) * near)
    const phase = (k * 0.618 + l * 0.27 + rnd() * 0.12) % 1
    const fall = names[(k * 5 + l) % 6]
    flakes.push(`<g transform="translate(${x} 0)"><g class="f${behindText(x) < 0.5 ? ' e' : ''}" transform="translate(0 ${r1(-30 + 1060 * phase)})" opacity="${Math.round(op * (1 - (1 - dim) * behindText(x)) * 100) / 100}" style="animation-name:${fall};animation-duration:${dur}s;animation-delay:-${r1(dur * phase)}s"><use href="#${kinds[k % kinds.length]}" transform="scale(${scale})"/></g></g>`)
  }
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.s{stroke:#5f8fc4}
@media (prefers-color-scheme:dark){.s{stroke:#e8f1fba6}}
.f{animation-timing-function:linear;animation-iteration-count:infinite}
@media (max-width:1150px){.e{opacity:.3}}
@media (prefers-reduced-motion:reduce){.f{animation:none}}
${frames}
</style>
<defs>${Object.entries(shapes).map(([id, { d, w }]) => `<path id="${id}" d="${d}" stroke-width="${w}"/>`).join('\n')}</defs>
<g class="s" fill="none" stroke-linecap="round" stroke-linejoin="round">
${flakes.join('\n')}
</g>
</svg>`
writeFileSync(out, `// Made by make-snow.mjs. The flakes fall with plain CSS, so no code runs while it snows.
export const SNOW = \`${svg}\`
`)
console.log(flakes.length, 'flakes,', svg.length, 'characters')
