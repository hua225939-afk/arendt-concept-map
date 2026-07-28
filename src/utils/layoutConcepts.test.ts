import { describe, expect, it } from 'vitest'
import { concepts } from '../data/concepts.ts'
import type { StageWeights } from '../types/concept.ts'
import type { MapEdge } from '../types/map.ts'
import {
  getRelatedIds,
  getStageWeightedX,
  createFocusMapNodes,
  focusGraphHeight,
  stageAnchorRatios,
} from './layoutConcepts.ts'

const stageWeights = (
  labor: number,
  work: number,
  action: number,
): StageWeights => ({ labor, work, action })

describe('getStageWeightedX', () => {
  it('places pure stage weights at their theory anchors', () => {
    const width = 1000
    expect(getStageWeightedX(stageWeights(1, 0, 0), width)).toBe(
      width * stageAnchorRatios.labor,
    )
    expect(getStageWeightedX(stageWeights(0, 1, 0), width)).toBe(
      width * stageAnchorRatios.work,
    )
    expect(getStageWeightedX(stageWeights(0, 0, 1), width)).toBe(
      width * stageAnchorRatios.action,
    )
  })

  it('uses all three dimensions without assuming that rightward means better', () => {
    const width = 1000
    const mixed = getStageWeightedX(stageWeights(0.5, 0.5, 0), width)
    expect(mixed).toBe(310)
    expect(mixed).toBeLessThan(getStageWeightedX(stageWeights(0, 0, 1), width))
  })
})

describe('createFocusMapNodes', () => {
  it('pins the selected concept to the visual center and reduces related nodes', () => {
    const freedom = concepts.find((concept) => concept.id === 'freedom')!
    const action = concepts.find((concept) => concept.id === 'action')!
    const nodes = createFocusMapNodes([freedom, action], 1000, freedom.id)
    const selected = nodes.find((node) => node.conceptId === freedom.id)!
    const related = nodes.find((node) => node.conceptId === action.id)!

    expect(selected.targetX).toBe(500)
    expect(selected.targetY).toBe(focusGraphHeight / 2)
    expect(selected.radius).toBeCloseTo(44 * 1.4)
    expect(related.radius).toBeCloseTo(48 * 0.62)
  })

  it.each(Array.from({ length: 10 }, (_, index) => index + 1))(
    'creates a stable non-overlapping radial layout for %i related concepts',
    (relatedCount) => {
      const selected = concepts[0]
      const input = [selected, ...concepts.slice(1, relatedCount + 1)]
      const first = createFocusMapNodes(input, 560, selected.id)
      const second = createFocusMapNodes(input, 560, selected.id)

      expect(second).toEqual(first)
      for (let index = 0; index < first.length; index += 1) {
        for (
          let otherIndex = index + 1;
          otherIndex < first.length;
          otherIndex += 1
        ) {
          const firstNode = first[index]
          const otherNode = first[otherIndex]
          const distance = Math.hypot(
            firstNode.x - otherNode.x,
            firstNode.y - otherNode.y,
          )
          expect(distance).toBeGreaterThanOrEqual(
            firstNode.radius + otherNode.radius,
          )
        }
      }

      const ringDistances = new Set(
        first
          .slice(1)
          .map((node) =>
            Math.round(Math.hypot(node.x - 280, node.y - focusGraphHeight / 2)),
          ),
      )
      expect(ringDistances.size).toBe(relatedCount >= 7 ? 2 : 1)
    },
  )
})

describe('getRelatedIds', () => {
  it('collects incoming and outgoing one-hop neighbors', () => {
    const edges: MapEdge[] = [
      {
        id: 'a|enables|b',
        sourceId: 'a',
        targetId: 'b',
        type: 'enables',
        description: 'A enables B',
      },
      {
        id: 'c|threatens|a',
        sourceId: 'c',
        targetId: 'a',
        type: 'threatens',
        description: 'C threatens A',
      },
    ]

    expect([...getRelatedIds('a', edges)].sort()).toEqual(['b', 'c'])
    expect(getRelatedIds(null, edges).size).toBe(0)
  })
})
