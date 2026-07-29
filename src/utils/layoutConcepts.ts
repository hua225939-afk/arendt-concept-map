import {
  isNodeConcept,
  type Concept,
  type NodeConcept,
  type Stage,
  type StageWeights,
} from '../types/concept.ts'
import type { MapEdge, MapNode } from '../types/map.ts'

export const mapHeight = 790
export const focusGraphHeight = 560
export const worldFocusGraphHeight = 620
export type FocusLayoutDensity = 'normal' | 'compact' | 'minimal'
export const axisY = 185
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

const laneYs = [370, 490, 610, 430, 550, 670]

export type NodeGeometry = Pick<
  MapNode,
  'radius' | 'halfWidth' | 'halfHeight' | 'collisionRadius'
>

export function getConceptGeometry(concept: NodeConcept): NodeGeometry {
  if (concept.kind === 'foundation') {
    return {
      radius: 48,
      halfWidth: 48,
      halfHeight: 48,
      collisionRadius: 58,
    }
  }

  if (concept.kind === 'structural') {
    return {
      radius: 40,
      halfWidth: 40,
      halfHeight: 40,
      collisionRadius: 50,
    }
  }

  return {
    radius: 44,
    halfWidth: 44,
    halfHeight: 44,
    collisionRadius: 54,
  }
}

function geometryFromRadius(radius: number): NodeGeometry {
  return {
    radius,
    halfWidth: radius,
    halfHeight: radius,
    collisionRadius: radius + 2,
  }
}

function clamp(minimum: number, value: number, maximum: number): number {
  return Math.max(minimum, Math.min(value, maximum))
}

function getFocusRelatedRadius(concept: NodeConcept, width: number): number {
  if (concept.kind === 'foundation') {
    return clamp(52, width * 0.05, 58)
  }
  if (concept.kind === 'structural') {
    return clamp(42, width * 0.043, 52)
  }
  return clamp(44, width * 0.046, 56)
}

function resolveFocusOverlaps(
  nodes: MapNode[],
  width: number,
): MapNode[] {
  const padding = 6

  for (let iteration = 0; iteration < 120; iteration += 1) {
    let moved = false

    for (let firstIndex = 0; firstIndex < nodes.length; firstIndex += 1) {
      for (
        let secondIndex = firstIndex + 1;
        secondIndex < nodes.length;
        secondIndex += 1
      ) {
        const first = nodes[firstIndex]
        const second = nodes[secondIndex]
        const dx = second.x - first.x
        const dy = second.y - first.y
        const distance = Math.max(0.001, Math.hypot(dx, dy))
        const minimumDistance =
          first.collisionRadius + second.collisionRadius
        if (distance >= minimumDistance) continue

        moved = true
        const overlap = minimumDistance - distance
        const unitX = dx / distance
        const unitY = dy / distance
        const firstShare = firstIndex === 0 ? 0 : overlap / 2
        const secondShare = overlap - firstShare

        first.x -= unitX * firstShare
        first.y -= unitY * firstShare
        second.x += unitX * secondShare
        second.y += unitY * secondShare
      }
    }

    for (const node of nodes.slice(1)) {
      node.x = clamp(
        node.radius + padding,
        node.x,
        width - node.radius - padding,
      )
      node.y = clamp(
        node.radius + padding,
        node.y,
        focusGraphHeight - node.radius - padding,
      )
    }

    if (!moved) break
  }

  for (const node of nodes) {
    node.targetX = node.x
    node.targetY = node.y
  }

  return nodes
}

export function getNodeBoundaryPoint(
  node: MapNode,
  towardX: number,
  towardY: number,
  padding = 0,
): { x: number; y: number } {
  const dx = towardX - node.x
  const dy = towardY - node.y
  if (dx === 0 && dy === 0) return { x: node.x, y: node.y }

  const halfWidth = node.halfWidth + padding
  const halfHeight = node.halfHeight + padding
  const scale = 1 / Math.sqrt(
    (dx * dx) / (halfWidth * halfWidth) +
    (dy * dy) / (halfHeight * halfHeight),
  )

  return {
    x: node.x + dx * scale,
    y: node.y + dy * scale,
  }
}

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
  if (!isNodeConcept(concept)) return node.y
  const direction = concept.index % 2 === 0 ? -1 : 1
  const candidate = node.y + direction * (node.radius + 14)
  return Math.max(218, Math.min(mapHeight - 30, candidate))
}

export function createMapNodes(
  concepts: readonly Concept[],
  width: number,
): MapNode[] {
  const laneCounters = { labor: 0, work: 0, action: 0 }

  return concepts.filter(isNodeConcept).map((concept) => {
    const targetX = getStageWeightedX(concept.stageWeights, width)

    const laneIndex = laneCounters[concept.primaryStage]++
    const targetY =
      concept.kind === 'foundation'
        ? axisY
        : laneYs[laneIndex % laneYs.length] +
          (concept.kind === 'structural' ? 26 : 0)
    const geometry = getConceptGeometry(concept)

    return {
      conceptId: concept.id,
      targetX,
      targetY,
      ...geometry,
      x: targetX,
      y: targetY,
    }
  })
}

export function createWorldFocusMapNodes(
  concepts: readonly Concept[],
  width: number,
  height = worldFocusGraphHeight,
  density: FocusLayoutDensity = 'normal',
): MapNode[] {
  if (density === 'minimal') return []

  const positions: Record<
    'labor' | 'work' | 'action' | 'fabrication' | 'common-world',
    { x: number; y: number }
  > = {
    labor: { x: width * (density === 'compact' ? 0.2 : 0.16), y: height * 0.76 },
    work: { x: width * 0.5, y: height * 0.82 },
    action: { x: width * (density === 'compact' ? 0.8 : 0.84), y: height * 0.76 },
    fabrication: { x: width * 0.34, y: height * 0.22 },
    'common-world': { x: width * 0.7, y: height * 0.25 },
  }

  return concepts.filter(isNodeConcept).flatMap((concept) => {
    const position = positions[concept.id as keyof typeof positions]
    if (!position) return []
    const radius = concept.kind === 'foundation'
      ? clamp(56, width * 0.085, 64)
      : clamp(48, width * 0.075, 56)
    const geometry = geometryFromRadius(radius)

    return [{
      conceptId: concept.id,
      targetX: position.x,
      targetY: position.y,
      ...geometry,
      x: position.x,
      y: position.y,
    }]
  })
}

export function createFocusMapNodes(
  concepts: readonly Concept[],
  width: number,
  selectedConceptId: string,
  density: FocusLayoutDensity = 'normal',
): MapNode[] {
  const selectedConcept = concepts.find(
    (concept) =>
      concept.id === selectedConceptId && isNodeConcept(concept),
  )
  if (!selectedConcept || !isNodeConcept(selectedConcept)) return []

  const centerX = width / 2
  const centerY = focusGraphHeight * 0.53
  const selectedGeometry = geometryFromRadius(
    density === 'minimal' ? 78 : clamp(78, width * 0.078, 98),
  )
  const kindPriority: Record<NodeConcept['kind'], number> = {
    foundation: 0,
    structural: 1,
    concept: 2,
  }
  const relatedConcepts = concepts.filter(
    (concept): concept is NodeConcept =>
      concept.id !== selectedConceptId && isNodeConcept(concept),
  ).sort(
    (first, second) =>
      kindPriority[first.kind] - kindPriority[second.kind] ||
      first.index - second.index,
  )
  if (density === 'minimal') {
    return [{
      conceptId: selectedConcept.id,
      targetX: centerX,
      targetY: centerY,
      ...selectedGeometry,
      x: centerX,
      y: centerY,
      fx: centerX,
      fy: centerY,
    }]
  }

  if (density === 'compact') {
    const compactAngles = [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6]
    const ringX = Math.min(150, width * 0.31)
    const ringY = 172
    const relatedNodes = relatedConcepts.slice(0, 3).map((concept, index) => {
      const angle = compactAngles[index]
      const targetX = centerX + Math.cos(angle) * ringX
      const targetY = centerY + Math.sin(angle) * ringY
      const geometry = geometryFromRadius(
        Math.min(50, getFocusRelatedRadius(concept, width)),
      )
      return {
        conceptId: concept.id,
        targetX,
        targetY,
        ...geometry,
        x: targetX,
        y: targetY,
      }
    })

    return resolveFocusOverlaps([{
      conceptId: selectedConcept.id,
      targetX: centerX,
      targetY: centerY,
      ...selectedGeometry,
      x: centerX,
      y: centerY,
      fx: centerX,
      fy: centerY,
    }, ...relatedNodes], width)
  }
  const innerCount = relatedConcepts.length >= 7
    ? Math.min(4, Math.ceil(relatedConcepts.length / 2))
    : 0
  const outerCount = relatedConcepts.length - innerCount
  const maximumRelatedRadius = Math.max(
    44,
    ...relatedConcepts.map((concept) => getFocusRelatedRadius(concept, width)),
  )
  const horizontalLimit = Math.max(
    176,
    width / 2 - maximumRelatedRadius - 18,
  )
  const singleRingX = Math.min(
    clamp(210, width * 0.34, 245),
    horizontalLimit,
  )
  const singleRingY = clamp(174, focusGraphHeight * 0.34, 196)
  const innerRingX = Math.min(
    clamp(205, width * 0.25, 238),
    horizontalLimit * 0.76,
  )
  const innerRingY = clamp(154, focusGraphHeight * 0.29, 174)
  const outerRingX = Math.min(
    clamp(285, width * 0.39, 330),
    horizontalLimit,
  )
  const outerRingY = clamp(194, focusGraphHeight * 0.37, 212)

  const relatedNodes = relatedConcepts.map((concept, index) => {
    const usesInnerRing = innerCount > 0 && index < innerCount
    const ringIndex = usesInnerRing ? index : index - innerCount
    const ringCount = usesInnerRing ? innerCount : outerCount
    const ringX = innerCount === 0
      ? singleRingX
      : usesInnerRing
        ? innerRingX
        : outerRingX
    const ringY = innerCount === 0
      ? singleRingY
      : usesInnerRing
        ? innerRingY
        : outerRingY
    const angleOffset = usesInnerRing || innerCount === 0
      ? -Math.PI / 2
      : -Math.PI / 2 + Math.PI / Math.max(1, ringCount)
    const angle = angleOffset + (Math.PI * 2 * ringIndex) / Math.max(1, ringCount)
    const targetX = centerX + Math.cos(angle) * ringX
    const targetY = centerY + Math.sin(angle) * ringY
    const geometry = geometryFromRadius(
      getFocusRelatedRadius(concept, width),
    )

    return {
      conceptId: concept.id,
      targetX,
      targetY,
      ...geometry,
      x: targetX,
      y: targetY,
    }
  })

  return resolveFocusOverlaps([
    {
      conceptId: selectedConcept.id,
      targetX: centerX,
      targetY: centerY,
      ...selectedGeometry,
      x: centerX,
      y: centerY,
      fx: centerX,
      fy: centerY,
    },
    ...relatedNodes,
  ], width)
}

export function createMapEdges(concepts: readonly Concept[]): MapEdge[] {
  return concepts.flatMap((concept) =>
    concept.relations.map((relation) => ({
      id: `${concept.id}|${relation.type}|${relation.targetId}`,
      sourceId: concept.id,
      targetId: relation.targetId,
      type: relation.type,
      description: relation.description,
      tier: relation.tier,
    })),
  )
}

export function getRelatedIds(
  conceptId: string | null,
  edges: readonly MapEdge[],
  tier: 1 | 2 | 'all' = 'all',
): Set<string> {
  const related = new Set<string>()
  if (!conceptId) return related

  for (const edge of edges) {
    const edgeTier = conceptsTier(edge)
    if (tier !== 'all' && edgeTier !== tier) continue
    if (edge.sourceId === conceptId) related.add(edge.targetId)
    if (edge.targetId === conceptId) related.add(edge.sourceId)
  }

  return related
}

function conceptsTier(edge: MapEdge): 1 | 2 {
  return edge.tier ?? 1
}
