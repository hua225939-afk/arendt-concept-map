import { describe, expect, it } from 'vitest'
import { concepts } from '../data/concepts.ts'
import { isNodeConcept, type StageWeights } from '../types/concept.ts'
import type { MapEdge } from '../types/map.ts'
import {
  getRelatedIds,
  getNodeBoundaryPoint,
  getStageWeightedX,
  createMapNodes,
  createFocusMapNodes,
  createWorldFocusMapNodes,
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
  it('pins the selected concept slightly below center and enlarges related nodes', () => {
    const freedom = concepts.find((concept) => concept.id === 'freedom')!
    const action = concepts.find((concept) => concept.id === 'action')!
    const nodes = createFocusMapNodes([freedom, action], 1000, freedom.id)
    const selected = nodes.find((node) => node.conceptId === freedom.id)!
    const related = nodes.find((node) => node.conceptId === action.id)!

    expect(selected.targetX).toBe(500)
    expect(selected.targetY).toBe(focusGraphHeight * 0.53)
    expect(selected.radius).toBe(78)
    expect(related.radius).toBe(52)
  })

  it.each(Array.from({ length: 10 }, (_, index) => index + 1))(
    'creates a stable non-overlapping radial layout for %i related concepts',
    (relatedCount) => {
      const nodeConcepts = concepts.filter(isNodeConcept)
      const selected = nodeConcepts[0]
      const input = [selected, ...nodeConcepts.slice(1, relatedCount + 1)]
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

      for (const node of first) {
        expect(node.x - node.radius).toBeGreaterThanOrEqual(0)
        expect(node.x + node.radius).toBeLessThanOrEqual(560)
        expect(node.y - node.radius).toBeGreaterThanOrEqual(0)
        expect(node.y + node.radius).toBeLessThanOrEqual(focusGraphHeight)
      }

      if (relatedCount >= 7) {
        const xs = first.map((node) => node.x)
        const ys = first.map((node) => node.y)
        expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(300)
        expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(300)
      }
    },
  )

  it('keeps the twelve-neighbor Action focus network separated', () => {
    const action = concepts.find((concept) => concept.id === 'action')!
    const related = concepts.filter(
      (concept) => concept.kind !== 'meta-foundation' && concept.id !== 'action',
    )
    const nodes = createFocusMapNodes(
      [action, ...related],
      1100,
      action.id,
    )

    expect(nodes).toHaveLength(13)
    for (let index = 0; index < nodes.length; index += 1) {
      for (let otherIndex = index + 1; otherIndex < nodes.length; otherIndex += 1) {
        const first = nodes[index]
        const second = nodes[otherIndex]
        expect(Math.hypot(first.x - second.x, first.y - second.y))
          .toBeGreaterThanOrEqual(
            first.radius + second.radius,
          )
      }
    }
  })

  it('keeps a fixed-size selected node and removes neighbors in minimal mode', () => {
    const freedom = concepts.find((concept) => concept.id === 'freedom')!
    const action = concepts.find((concept) => concept.id === 'action')!
    const nodes = createFocusMapNodes(
      [freedom, action],
      300,
      freedom.id,
      'minimal',
    )

    expect(nodes).toHaveLength(1)
    expect(nodes[0].conceptId).toBe('freedom')
    expect(nodes[0].radius).toBe(78)
    expect(nodes[0].x).toBe(150)
  })

  it('limits compact mode to three related nodes', () => {
    const nodeConcepts = concepts.filter(isNodeConcept)
    const selected = nodeConcepts[0]
    const nodes = createFocusMapNodes(
      nodeConcepts,
      520,
      selected.id,
      'compact',
    )

    expect(nodes).toHaveLength(4)
    expect(nodes[0].conceptId).toBe(selected.id)
  })
})

describe('createWorldFocusMapNodes', () => {
  it('uses a five-node world-building layout without a World node', () => {
    const nodes = createWorldFocusMapNodes(concepts, 800)
    const byId = new Map(nodes.map((node) => [node.conceptId, node]))

    expect(nodes.map((node) => node.conceptId)).toEqual([
      'labor',
      'work',
      'action',
      'fabrication',
      'common-world',
    ])
    expect(byId.has('world')).toBe(false)
    expect(byId.get('labor')!.x).toBeLessThan(byId.get('work')!.x)
    expect(byId.get('work')!.x).toBeLessThan(byId.get('action')!.x)
    expect(byId.get('fabrication')!.y).toBeLessThan(byId.get('work')!.y)
    expect(byId.get('common-world')!.y).toBeLessThan(byId.get('action')!.y)
    expect(byId.get('labor')!.radius * 2).toBeGreaterThanOrEqual(112)
    expect(byId.get('labor')!.radius * 2).toBeLessThanOrEqual(128)
    expect(byId.get('fabrication')!.radius * 2).toBeGreaterThanOrEqual(96)
    expect(byId.get('fabrication')!.radius * 2).toBeLessThanOrEqual(112)
  })

  it('keeps minimal World focus free of circular nodes', () => {
    expect(createWorldFocusMapNodes(
      concepts,
      300,
      undefined,
      'minimal',
    )).toEqual([])
  })
})

describe('node geometry', () => {
  it('keeps World out of normal D3 node geometry and simulation input', () => {
    const nodes = createMapNodes(concepts, 1000)
    expect(nodes).toHaveLength(13)
    expect(nodes.some((node) => node.conceptId === 'world')).toBe(false)
  })

  it('restores the compact circular sizes for all three node kinds', () => {
    const nodes = createMapNodes(concepts, 1000)
    const labor = nodes.find((node) => node.conceptId === 'labor')!
    const freedom = nodes.find((node) => node.conceptId === 'freedom')!
    const politics = nodes.find((node) => node.conceptId === 'politics')!

    expect([labor.halfWidth * 2, labor.halfHeight * 2]).toEqual([96, 96])
    expect(freedom.halfWidth * 2).toBe(88)
    expect(politics.halfWidth * 2).toBe(80)
    expect([labor.collisionRadius, freedom.collisionRadius, politics.collisionRadius])
      .toEqual([58, 54, 50])
  })

  it('intersects the restored circular foundation boundary', () => {
    const labor = createMapNodes(concepts, 1000)
      .find((node) => node.conceptId === 'labor')!
    const horizontal = getNodeBoundaryPoint(labor, labor.x + 500, labor.y)
    const vertical = getNodeBoundaryPoint(labor, labor.x, labor.y + 500)

    expect(horizontal.x - labor.x).toBeCloseTo(48)
    expect(vertical.y - labor.y).toBeCloseTo(48)
  })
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
