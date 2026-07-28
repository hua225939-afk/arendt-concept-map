import type { Concept } from '../types/concept.ts'
import type { MapEdge, MapNode } from '../types/map.ts'

export const mapHeight = 700
export const axisY = 148
export const stageAnchorRatios = {
  labor: 0.12,
  work: 0.5,
  action: 0.88,
} as const

const laneYs = [284, 408, 532, 346, 470, 594]

export function createMapNodes(
  concepts: readonly Concept[],
  width: number,
): MapNode[] {
  const laneCounters = { labor: 0, work: 0, action: 0 }

  return concepts.map((concept) => {
    const targetX =
      concept.stageWeights.labor * width * stageAnchorRatios.labor +
      concept.stageWeights.work * width * stageAnchorRatios.work +
      concept.stageWeights.action * width * stageAnchorRatios.action

    const laneIndex = laneCounters[concept.primaryStage]++
    const targetY =
      concept.kind === 'foundation'
        ? axisY
        : laneYs[laneIndex % laneYs.length] +
          (concept.kind === 'structural' ? 26 : 0)
    const radius =
      concept.kind === 'foundation' ? 48 : concept.kind === 'structural' ? 40 : 44

    return {
      conceptId: concept.id,
      targetX,
      targetY,
      radius,
      x: targetX,
      y: targetY,
    }
  })
}

export function createMapEdges(concepts: readonly Concept[]): MapEdge[] {
  return concepts.flatMap((concept) =>
    concept.relations.map((relation) => ({
      id: `${concept.id}|${relation.type}|${relation.targetId}`,
      sourceId: concept.id,
      targetId: relation.targetId,
      type: relation.type,
      description: relation.description,
    })),
  )
}

export function getRelatedIds(
  conceptId: string | null,
  edges: readonly MapEdge[],
): Set<string> {
  const related = new Set<string>()
  if (!conceptId) return related

  for (const edge of edges) {
    if (edge.sourceId === conceptId) related.add(edge.targetId)
    if (edge.targetId === conceptId) related.add(edge.sourceId)
  }

  return related
}

