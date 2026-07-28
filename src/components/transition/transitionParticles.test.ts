import { describe, expect, it } from 'vitest'
import { createDissolveParticles } from './transitionParticles.ts'

describe('createDissolveParticles', () => {
  it('returns stable particles for the same stage and count', () => {
    expect(createDissolveParticles('labor', 20)).toEqual(
      createDissolveParticles('labor', 20),
    )
  })

  it('uses different seeded layouts for each theory stage', () => {
    expect(createDissolveParticles('labor', 20)).not.toEqual(
      createDissolveParticles('work', 20),
    )
  })
})
