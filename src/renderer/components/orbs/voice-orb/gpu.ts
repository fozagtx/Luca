import { d, std, tgpu } from 'typegpu'

import { rot2 } from '@/lib/shader'

/*
 * Luca's own voice orb: glowing currents of value noise turning inside a glass ball.
 */

const OCTAVES = 4

export const voiceOrbParams = d.struct({
  anim: d.f32,
  c_deep: d.vec3f,
  c_glow: d.vec3f,
  c_rim: d.vec3f,
  inputVol: d.f32,
  outputVol: d.f32,
  p_flow: d.f32,
  p_glow: d.f32,
  p_radius: d.f32,
  p_scale: d.f32,
  p_sharpness: d.f32,
  p_spin: d.f32,
  p_swirl: d.f32,
  res: d.vec2f,
  time: d.f32
})

const layout = tgpu
  .bindGroupLayout({
    params: { uniform: voiceOrbParams }
  })
  .$idx(0)

/** Pseudo-random 0..1 value for one lattice point. */
const hash = tgpu.fn(
  [d.vec3f],
  d.f32
)((cell) => {
  'use gpu'
  return std.fract(std.sin(std.dot(cell, d.vec3f(127.1, 311.7, 74.7))) * 43758.547)
})

/** Value noise: the eight corners of the lattice cell, blended smoothly. */
const noise = tgpu.fn(
  [d.vec3f],
  d.f32
)((p) => {
  'use gpu'
  const cell = std.floor(p)
  const f = std.fract(p)
  const w = f.mul(f).mul(d.vec3f(3).sub(f.mul(2)))

  const near = std.mix(
    std.mix(hash(cell), hash(cell.add(d.vec3f(1, 0, 0))), w.x),
    std.mix(hash(cell.add(d.vec3f(0, 1, 0))), hash(cell.add(d.vec3f(1, 1, 0))), w.x),
    w.y
  )
  const far = std.mix(
    std.mix(hash(cell.add(d.vec3f(0, 0, 1))), hash(cell.add(d.vec3f(1, 0, 1))), w.x),
    std.mix(hash(cell.add(d.vec3f(0, 1, 1))), hash(cell.add(d.vec3f(1, 1, 1))), w.x),
    w.y
  )
  return std.mix(near, far, w.z)
})

/** Octaves of noise at doubling frequency and halving weight, normalized to 0..1. */
const fbm = tgpu.fn(
  [d.vec3f],
  d.f32
)((p) => {
  'use gpu'
  let q = d.vec3f(p)
  let sum = d.f32(0)
  let weight = d.f32(0.5)
  let total = d.f32(0)
  for (const i of std.range(OCTAVES)) {
    sum += noise(q) * weight
    total += weight
    // shift each octave so their lattices don't line up
    q = q.mul(2).add(17.3 + d.f32(i))
    weight *= 0.5
  }
  return sum / total
})

const voiceOrbFragment = tgpu
  .fragmentFn({
    in: { uv: d.vec2f },
    out: d.vec4f
  })((input) => {
    'use gpu'
    const u = layout.$.params
    const size = std.min(u.res.x, u.res.y)
    const uv = input.uv.mul(u.res).mul(2).sub(u.res).div(size)

    // the ball swells a little with either voice
    const radius = u.p_radius * (1 + 0.06 * u.inputVol + 0.03 * u.outputVol)
    const p = uv.div(radius)
    const r2 = std.dot(p, p)

    // one pixel of antialiasing at any canvas size
    const aa = 2 / (size * radius)
    const coverage = 1 - std.smoothstep(1 - aa, 1 + aa, std.sqrt(r2))
    if (coverage <= 0) {
      return d.vec4f()
    }

    const z = std.sqrt(std.max(1 - r2, 0))
    const normal = d.vec3f(p, z)

    // turn the surface about the vertical axis, then let the noise flow through it
    const turned = std.mul(rot2(u.p_spin), normal.xz)
    const q = d.vec3f(turned.x, p.y, turned.y).mul(u.p_scale)
    const flow = d.vec3f(0, u.p_flow, 0)
    const bend = noise(q.add(flow)) - 0.5
    const field = fbm(q.add(d.vec3f(bend, -bend, bend).mul(u.p_swirl)).sub(flow.mul(0.6)))

    // currents: light gathers where the field crosses its midpoint
    const gain = 1 + 1.6 * u.inputVol + 0.5 * u.outputVol
    const current = std.exp(-std.abs(field - 0.5) * u.p_sharpness)
    const haze = std.smoothstep(0.3, 0.75, field)

    // glass: soft key light from the upper left (y points down), a small highlight, a bright rim
    const light = std.normalize(d.vec3f(-0.5, -0.6, 0.65))
    const facing = std.max(std.dot(normal, light), 0)
    const highlight = std.pow(facing, 48)
    const fresnel = std.pow(1 - z, 3)

    const body = std.mix(u.c_deep, u.c_glow, haze * 0.35).mul(0.55 + 0.6 * facing)
    const lit = body
      .add(u.c_glow.mul(current * u.p_glow * gain * (0.35 + 0.65 * z)))
      .add(u.c_rim.mul(fresnel * 0.8))
      .add(d.vec3f(highlight * 0.35))

    // roll highlights off instead of clipping them; alpha is coverage, so premultiply
    const color = d.vec3f(1).sub(std.exp(lit.mul(-1.4)))
    return d.vec4f(color.mul(coverage), coverage)
  })
  .$name('voiceOrbFragment')

export const voiceOrbShader = tgpu.resolve([voiceOrbFragment])
