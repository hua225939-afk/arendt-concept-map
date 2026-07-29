import type { Concept } from '../types/concept.ts'
import type { MapEdge, MapNode } from '../types/map.ts'
import {
  relationSemanticByType,
  relationSemanticEnglishLabels,
  relationSemanticLabels,
} from '../data/relationSemantics.ts'
import { relationTypeLabels } from '../types/map.ts'
import { getNodeBoundaryPoint } from '../utils/layoutConcepts.ts'
import {
  getWorldRelationAnchors,
  type WorldFieldGeometry,
} from '../utils/worldFieldGeometry.ts'

type WorldFocusRelationLayerProps = {
  conceptsById: ReadonlyMap<string, Concept>
  edges: readonly MapEdge[]
  geometry: WorldFieldGeometry
  hoveredConceptId: string | null
  hoveredRelationId: string | null
  mapHeight: number
  nodesById: ReadonlyMap<string, MapNode>
  onHoverRelation: (relationId: string | null) => void
  showLabels?: boolean
}

function quadraticPoint(
  start: { x: number; y: number },
  control: { x: number; y: number },
  end: { x: number; y: number },
  progress: number,
) {
  const inverse = 1 - progress
  return {
    x:
      inverse * inverse * start.x +
      2 * inverse * progress * control.x +
      progress * progress * end.x,
    y:
      inverse * inverse * start.y +
      2 * inverse * progress * control.y +
      progress * progress * end.y,
  }
}

export function WorldFocusRelationLayer({
  conceptsById,
  edges,
  geometry,
  hoveredConceptId,
  hoveredRelationId,
  mapHeight,
  nodesById,
  onHoverRelation,
  showLabels = true,
}: WorldFocusRelationLayerProps) {
  const anchors = getWorldRelationAnchors(geometry)

  return (
    <g className="world-focus-relations">
      <defs>
        {Object.keys(relationSemanticLabels).map((semantic) => (
          <marker
            className={`relation-arrow relation-arrow--${semantic}`}
            id={`world-focus-arrow-${semantic}`}
            key={semantic}
            markerHeight="8"
            markerWidth="8"
            orient="auto"
            refX="7"
            refY="4"
            viewBox="0 0 8 8"
          >
            <path d="M0 0L8 4L0 8Z" />
          </marker>
        ))}
      </defs>

      {edges.map((edge) => {
        const relatedId =
          edge.sourceId === 'world' ? edge.targetId : edge.sourceId
        const node = nodesById.get(relatedId)
        const anchor = anchors[relatedId]
        if (!node || !anchor) return null

        const semantic = relationSemanticByType[edge.type]
        const nodeBoundary = getNodeBoundaryPoint(
          node,
          anchor.x,
          anchor.y,
          edge.sourceId === 'world' ? 8 : 0,
        )
        const start = edge.sourceId === 'world' ? anchor : nodeBoundary
        const end = edge.sourceId === 'world' ? nodeBoundary : anchor
        const dx = end.x - start.x
        const dy = end.y - start.y
        const distance = Math.max(1, Math.hypot(dx, dy))
        const control = {
          x: (start.x + end.x) / 2 - (dy / distance) * anchor.curve,
          y: (start.y + end.y) / 2 + (dx / distance) * anchor.curve,
        }
        const labelPoint = quadraticPoint(start, control, end, 0.5)
        const sourceConcept = conceptsById.get(edge.sourceId)
        const targetConcept = conceptsById.get(edge.targetId)
        const isInspected =
          hoveredRelationId === edge.id || hoveredConceptId === relatedId
        const hasInspection = Boolean(
          hoveredRelationId ||
            (hoveredConceptId && hoveredConceptId !== 'world'),
        )
        const isMuted = hasInspection && !isInspected
        const popoverX = Math.max(
          8,
          Math.min(geometry.centerX * 2 - 286, labelPoint.x - 139),
        )
        const popoverY = Math.max(
          8,
          Math.min(mapHeight - 142, labelPoint.y + 20),
        )

        return (
          <g
            aria-label={`${sourceConcept?.labelZh}到${targetConcept?.labelZh}，${relationSemanticLabels[semantic]}，${relationTypeLabels[edge.type]}。${edge.description}`}
            className={[
              'world-focus-relation',
              `relation--${semantic}`,
              isInspected ? 'is-inspected' : '',
              isMuted ? 'is-muted' : '',
            ].filter(Boolean).join(' ')}
            key={edge.id}
            onBlur={() => onHoverRelation(null)}
            onFocus={() => onHoverRelation(edge.id)}
            onPointerCancel={() => onHoverRelation(null)}
            onPointerEnter={() => onHoverRelation(edge.id)}
            onPointerLeave={() => onHoverRelation(null)}
            role="img"
            tabIndex={0}
          >
            <path
              className="world-focus-relation__hit"
              d={`M${start.x} ${start.y}Q${control.x} ${control.y} ${end.x} ${end.y}`}
            />
            <path
              className="world-focus-relation__line"
              d={`M${start.x} ${start.y}Q${control.x} ${control.y} ${end.x} ${end.y}`}
              markerEnd={`url(#world-focus-arrow-${semantic})`}
              pathLength="1"
            />
            {showLabels && (
              <g
                className="world-focus-relation__label"
                transform={`translate(${labelPoint.x} ${labelPoint.y})`}
              >
                <text textAnchor="middle">
                  {relationTypeLabels[edge.type]}
                </text>
                <foreignObject height="42" width="150" x="-75" y="8">
                  <p>{edge.description}</p>
                </foreignObject>
              </g>
            )}
            {isInspected && (
              <foreignObject
                className="map-popover world-focus-relation__popover"
                height="142"
                pointerEvents="none"
                width="278"
                x={popoverX}
                y={popoverY}
              >
                <div>
                  <p>
                    {relationSemanticEnglishLabels[semantic]} ·{' '}
                    {relationSemanticLabels[semantic]} ·{' '}
                    {relationTypeLabels[edge.type]}
                  </p>
                  <h3>
                    {sourceConcept?.labelEn.toUpperCase()}
                    <span aria-hidden="true"> → </span>
                    {targetConcept?.labelEn.toUpperCase()}
                  </h3>
                  <div>{edge.description}</div>
                </div>
              </foreignObject>
            )}
          </g>
        )
      })}
    </g>
  )
}
