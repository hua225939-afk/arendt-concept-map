import { describe, expect, it } from 'vitest'
import { concepts } from '../data/concepts.ts'
import {
  relationSemanticByType,
  relationSemanticLabels,
} from '../data/relationSemantics.ts'
import { validateConcepts } from './validateConcepts.ts'

describe('validateConcepts', () => {
  it('accepts the complete fourth-stage concept dataset', () => {
    expect(() => validateConcepts(concepts)).not.toThrow()
    expect(concepts).toHaveLength(13)
  })

  it('rejects invalid reality weights', () => {
    const invalid = structuredClone(concepts)
    invalid[0].positionShift.realityWeights = {
      labor: 0.8,
      work: 0.8,
      action: 0,
    }

    expect(() => validateConcepts(invalid)).toThrow(
      '现实阶段权重之和不为 1',
    )
  })

  it('covers all five relation semantics with actual edges', () => {
    const semantics = new Set(
      concepts.flatMap((concept) =>
        concept.relations.map((relation) => relationSemanticByType[relation.type]),
      ),
    )

    expect(semantics).toEqual(new Set(Object.keys(relationSemanticLabels)))
  })

  it('keeps Freedom aligned with the qualitative ○ ○ ● matrix', () => {
    const freedom = concepts.find((concept) => concept.id === 'freedom')
    expect(freedom?.primaryStage).toBe('action')
    expect(freedom?.stageWeights).toEqual({
      labor: 2 / 7,
      work: 2 / 7,
      action: 3 / 7,
    })
  })
})
