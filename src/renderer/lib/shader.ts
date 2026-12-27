/*
 * From shadercn (https://github.com/shadcn-labs/shadercn), MIT License.
 * Copyright (c) 2026 Shadcn Labs. Full terms: ../components/orbs/LICENSE-shadercn.txt
 */

import { d, std, tgpu } from 'typegpu'

/** 2D rotation matrix — spins and tilts a ray before marching it. */
export const rot2 = tgpu.fn(
  [d.f32],
  d.mat2x2f
)((angle) => {
  'use gpu'
  const c = std.cos(angle)
  const s = std.sin(angle)
  return d.mat2x2f(d.vec2f(c, -s), d.vec2f(s, c))
})
