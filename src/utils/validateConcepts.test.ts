import { describe, expect, it } from 'vitest'
import { concepts } from '../data/concepts.ts'
import { isNodeConcept } from '../types/concept.ts'
import {
  relationSemanticByType,
  relationSemanticLabels,
} from '../data/relationSemantics.ts'
import { validateConcepts } from './validateConcepts.ts'

describe('validateConcepts', () => {
  it('accepts the complete fourth-stage concept dataset', () => {
    expect(() => validateConcepts(concepts)).not.toThrow()
    expect(concepts).toHaveLength(14)
    expect(concepts[0]).toMatchObject({
      id: 'world',
      kind: 'meta-foundation',
      displayMode: 'field',
    })
  })

  it('rejects invalid reality weights', () => {
    const invalid = structuredClone(concepts)
    const firstNode = invalid.find(isNodeConcept)!
    firstNode.positionShift.realityWeights = {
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

  it('keeps World relations differentiated and tiered', () => {
    const edgeKeys = concepts.flatMap((concept) =>
      concept.relations.map((relation) =>
        `${concept.id}|${relation.type}|${relation.targetId}|${relation.tier ?? 1}`,
      ),
    )

    expect(edgeKeys).toContain('labor|in_tension_with|world|1')
    expect(edgeKeys).toContain('work|builds|world|1')
    expect(edgeKeys).toContain('fabrication|builds|world|1')
    expect(edgeKeys).toContain('world|grounds|common-world|1')
    expect(edgeKeys).toContain('world|enables|action|1')
    expect(edgeKeys).toContain('action|renews|common-world|1')
    expect(edgeKeys).toContain('evil|destroys|world|2')
    expect(edgeKeys).not.toContain('work|builds|common-world|1')
  })

  it('keeps Freedom aligned with the qualitative ○ ○ ● matrix', () => {
    const freedom = concepts.find((concept) => concept.id === 'freedom')
    expect(freedom && isNodeConcept(freedom)).toBe(true)
    if (!freedom || !isNodeConcept(freedom)) return
    expect(freedom?.primaryStage).toBe('action')
    expect(freedom?.stageWeights).toEqual({
      labor: 2 / 7,
      work: 2 / 7,
      action: 3 / 7,
    })
  })
})
