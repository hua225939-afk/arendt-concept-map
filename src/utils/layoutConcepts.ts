import type { Concept, Stage, StageWeights } from '../types/concept.ts'
import type { MapEdge, MapNode } from '../types/map.ts'

export const mapHeight = 700
export const focusGraphHeight = 560
export const axisY = 148
export type StageAnchorRatios = Record<Stage, number>

export const stageAnchorRatios: StageAnchorRatios = {
  labor: 0.12,
  work: 0.5,
  action: 0.88,
}

export const focusStageAnchorRatios: StageAnchorRatios = {
  labor: 0.15,
  work: 0.5,
  action: 0.85,
}

const laneYs = [284, 408, 532, 346, 470, 594]

export function getStageWeightedX(
  weights: StageWeights,
  width: number,
  anchors: StageAnchorRatios = stageAnchorRatios,
): number {
  return (
    weights.labor * width * anchors.labor +
    weights.work * width * anchors.work +
    weights.action * width * anchors.action
  )
}

export function getTrajectoryY(concept: Concept, node: MapNode): number {
  const direction = concept.index % 2 === 0 ? -1 : 1
  const candidate = node.y + direction * (node.radius + 14)
  return Math.max(218, Math.min(mapHeight - 30, candidate))
}

function getConceptRadius(concept: Concept): number {
  return concept.kind === 'foundation'
    ? 48
    : concept.kind === 'structural'
      ? 40
      : 44
}

export function createMapNodes(
  concepts: readonly Concept[],
  width: number,
): MapNode[] {
  const laneCounters = { labor: 0, work: 0, action: 0 }

  return concepts.map((concept) => {
    const targetX = getStageWeightedX(concept.stageWeights, width)

    const laneIndex = laneCounters[concept.primaryStage]++
    const targetY =
      concept.kind === 'foundation'
        ? axisY
        : laneYs[laneIndex % laneYs.length] +
          (concept.kind === 'structural' ? 26 : 0)
    const radius = getConceptRadius(concept)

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

export function createFocusMapNodes(
  concepts: readonly Concept[],
  width: number,
  selectedConceptId: string,
): MapNode[] {
  const selectedConcept = concepts.find(
    (concept) => concept.id === selectedConceptId,
  )
  if (!selectedConcept) return []

  const centerX = width / 2
  const centerY = focusGraphHeight / 2
  const selectedRadius = getConceptRadius(selectedConcept) * 1.4
  const relatedConcepts = concepts.filter(
    (concept) => concept.id !== selectedConceptId,
  )
  const innerCount = relatedConcepts.length >= 7
    ? Math.min(4, Math.ceil(relatedConcepts.length / 2))
    : 0
  const outerCount = relatedConcepts.length - innerCount
  const singleRingRadius = Math.min(width * 0.34, focusGraphHeight * 0.34)
  const innerRingRadius = Math.min(width * 0.23, focusGraphHeight * 0.23)
  const outerRingRadius = Math.min(width * 0.39, focusGraphHeight * 0.39)

  const relatedNodes = relatedConcepts.map((concept, index) => {
    const usesInnerRing = innerCount > 0 && index < innerCount
    const ringIndex = usesInnerRing ? index : index - innerCount
    const ringCount = usesInnerRing ? innerCount : outerCount
    const ringRadius = innerCount === 0
      ? singleRingRadius
      : usesInnerRing
        ? innerRingRadius
        : outerRingRadius
    const angleOffset = usesInnerRing || innerCount === 0
      ? -Math.PI / 2
      : -Math.PI / 2 + Math.PI / Math.max(1, ringCount)
    const angle = angleOffset + (Math.PI * 2 * ringIndex) / Math.max(1, ringCount)
    const targetX = centerX + Math.cos(angle) * ringRadius
    const targetY = centerY + Math.sin(angle) * ringRadius
    const radius = getConceptRadius(concept) * 0.62

    return {
      conceptId: concept.id,
      targetX,
      targetY,
      radius,
      x: targetX,
      y: targetY,
    }
  })

  return [
    {
      conceptId: selectedConcept.id,
      targetX: centerX,
      targetY: centerY,
      radius: selectedRadius,
      x: centerX,
      y: centerY,
      fx: centerX,
      fy: centerY,
    },
    ...relatedNodes,
  ]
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
