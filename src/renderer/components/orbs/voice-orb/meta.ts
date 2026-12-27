import type { OrbVariant } from '@/components/orbs/renderer'
import { voiceOrbParams, voiceOrbShader } from '@/components/orbs/voice-orb/gpu'

export const voiceOrb: OrbVariant = {
  key: 'voice-orb',
  label: 'Voice orb',
  note: 'glowing currents turning inside a glass ball',
  shader: voiceOrbShader,
  uniforms: voiceOrbParams,
  params: [
    { key: 'flow', label: 'Flow', min: 0, max: 4, step: 0.05, default: 0.35, integrate: true },
    { key: 'spin', label: 'Spin', min: 0, max: 4, step: 0.05, default: 0.25, integrate: true },
    { key: 'radius', label: 'Radius', min: 0.2, max: 1, step: 0.01, default: 0.88 },
    { key: 'scale', label: 'Current scale', min: 0.5, max: 6, step: 0.1, default: 1.7 },
    { key: 'swirl', label: 'Swirl', min: 0, max: 5, step: 0.05, default: 1.6 },
    { key: 'sharpness', label: 'Current sharpness', min: 2, max: 60, step: 1, default: 22 },
    { key: 'glow', label: 'Glow', min: 0, max: 4, step: 0.05, default: 0.9 }
  ],
  colors: [
    { key: 'deep', label: 'Body', default: '#0d1624' },
    { key: 'glow', label: 'Currents', default: '#9cc4f2' },
    { key: 'rim', label: 'Rim', default: '#c4dcf8' }
  ],
  // cool steel at rest, violet while Luca works, magenta for the answer
  stateColors: {
    idle: { deep: '#0d1624', glow: '#9cc4f2', rim: '#c4dcf8' },
    thinking: { deep: '#120d33', glow: '#8a72ff', rim: '#b9a8ff' },
    speaking: { deep: '#2b0a1f', glow: '#ff5cb8', rim: '#ffb3dc' }
  },
  statePresets: {
    idle: { flow: 0.35, spin: 0.25, scale: 1.7, swirl: 1.6, sharpness: 22, glow: 0.9 },
    // tight, fast threads
    thinking: { flow: 0.9, spin: 1.1, scale: 2.3, swirl: 2.8, sharpness: 34, glow: 1.2 },
    // broad, bright waves
    speaking: { flow: 1.2, spin: 0.4, scale: 1.3, swirl: 2, sharpness: 14, glow: 1 }
  }
}
