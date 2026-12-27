/**
 * Draws resources/textures/crumple.jpg, the crumpled paper behind the Studio look: soft diagonal
 * folds lit from one side, plus fine grain, around mid grey so it can be blended over any color.
 * Luca's own, the same on every run. Run with `npm run paper` (macOS: `sips` writes the JPEG).
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const out = join(fileURLToPath(import.meta.url), '../../resources/textures/crumple.jpg')
const W = 1440
const H = 2560
const FOLDS = 46
/** Spread of the folds and of the grain, in 0–255 levels. */
const FOLD_LEVELS = 25
const GRAIN_LEVELS = 5

/** Small seeded generator (a 32-bit linear congruential one), so the paper never changes. */
let seed = 20261227
const random = (): number => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 2 ** 32
}
const between = (lo: number, hi: number): number => lo + random() * (hi - lo)

/**
 * A fold is a crease along a line: the paper tips one way on one side of it and the other way on
 * the other, flattening out with distance and towards the crease's ends.
 */
const folds = Array.from({ length: FOLDS }, () => {
  // most creases run up to the right; a few cross them
  const angle = random() < 0.78 ? between(-1.05, -0.3) : between(-1.9, 0.5)
  return {
    x: between(-0.1, 1.1) * W,
    y: between(-0.1, 1.1) * H,
    cos: Math.cos(angle),
    sin: Math.sin(angle),
    length: between(350, 1300),
    reach: between(90, 380),
    soft: between(14, 80),
    depth: between(0.35, 1) * (random() < 0.5 ? -1 : 1)
  }
})

const shade = new Float32Array(W * H)
let sum = 0
let squares = 0
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    let v = 0
    for (const f of folds) {
      const dx = x - f.x
      const dy = y - f.y
      const along = (dx * f.cos + dy * f.sin) / f.length
      const across = dy * f.cos - dx * f.sin
      const far = along * along + (across / f.reach) ** 2
      if (far > 9) continue
      v += f.depth * (across / Math.hypot(across, f.soft)) * Math.exp(-far)
    }
    shade[y * W + x] = v
    sum += v
    squares += v * v
  }
}
const mean = sum / shade.length
const scale = FOLD_LEVELS / Math.sqrt(squares / shade.length - mean * mean)

// a 24-bit BMP: rows bottom to top, already a multiple of four bytes at this width
const bmp = Buffer.alloc(54 + W * H * 3)
bmp.write('BM')
bmp.writeUInt32LE(bmp.length, 2)
bmp.writeUInt32LE(54, 10)
bmp.writeUInt32LE(40, 14)
bmp.writeInt32LE(W, 18)
bmp.writeInt32LE(H, 22)
bmp.writeUInt16LE(1, 26)
bmp.writeUInt16LE(24, 28)
bmp.writeUInt32LE(W * H * 3, 34)
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const grain = (random() + random() + random() - 1.5) * 2 * GRAIN_LEVELS
    const v = 128 + (shade[y * W + x] - mean) * scale + grain
    const at = 54 + ((H - 1 - y) * W + x) * 3
    bmp.fill(Math.min(255, Math.max(0, Math.round(v))), at, at + 3)
  }
}

const dir = mkdtempSync(join(tmpdir(), 'luca-paper-'))
try {
  const src = join(dir, 'paper.bmp')
  writeFileSync(src, bmp)
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '60', src, '--out', out], {
    stdio: 'ignore'
  })
} finally {
  rmSync(dir, { recursive: true })
}
console.log(`Wrote ${out}`)
