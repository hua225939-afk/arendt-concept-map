import type { Concept } from '../types/concept.ts'
import {
  relationSemanticByType,
  relationSemanticEnglishLabels,
  relationSemanticLabels,
} from '../data/relationSemantics.ts'
import { relationTypeLabels, type MapEdge, type MapNode } from '../types/map.ts'
import { getNodeBoundaryPoint } from '../utils/layoutConcepts.ts'
import type { MapRevealState } from './ConceptNode.tsx'

type RelationLayerProps = {
  conceptsById: ReadonlyMap<string, Concept>
  edges: readonly MapEdge[]
  nodesById: ReadonlyMap<string, MapNode>
  activeId: string | null
  mapWidth: number
  mapHeight: number
  hoveredRelationId: string | null
  onHoverRelation: (relationId: string | null) => void
  emphasizeConnected?: boolean
  showInlineLabels: boolean
  minimumInlineLabelDistance?: number
  revealState?: MapRevealState
}

const semantics = Object.keys(relationSemanticLabels) as Array<
  keyof typeof relationSemanticLabels
>

export function RelationLayer({
  conceptsById,
  edges,
  nodesById,
  activeId,
  mapWidth,
  mapHeight,
  hoveredRelationId,
  onHoverRelation,
  emphasizeConnected = false,
  showInlineLabels,
  minimumInlineLabelDistance = 0,
  revealState = 'visible',
}: RelationLayerProps) {
  return (
    <g className={`relation-layer relation-layer--${revealState}`}>
      <defs>
        {semantics.map((semantic) => (
          <marker
            className={`relation-arrow relation-arrow--${semantic}`}
            id={`relation-arrow-${semantic}`}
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

      {edges.map((edge, edgeIndex) => {
        const source = nodesById.get(edge.sourceId)
        const target = nodesById.get(edge.targetId)
        if (!source || !target) return null

        const semantic = relationSemanticByType[edge.type]
        const isConnected =
          activeId === edge.sourceId ||
          activeId === edge.targetId
        const isInspected = hoveredRelationId === edge.id
        const isMuted = hoveredRelationId
          ? !isInspected
          : activeId
            ? !isConnected
            : true
        const start = getNodeBoundaryPoint(source, target.x, target.y)
        const end = getNodeBoundaryPoint(target, source.x, source.y, 8)
        const startX = start.x
        const startY = start.y
        const endX = end.x
        const endY = end.y
        const midX = (startX + endX) / 2
        const midY = (startY + endY) / 2
        const centerDistance = Math.hypot(
          target.x - source.x,
          target.y - source.y,
        )
        const sourceConcept = conceptsById.get(edge.sourceId)
        const targetConcept = conceptsById.get(edge.targetId)
        const tooltipWidth = 292
        const tooltipHeight = 166
        const tooltipX = Math.max(
          10,
          Math.min(mapWidth - tooltipWidth - 10, midX - tooltipWidth / 2),
        )
        const tooltipY = Math.max(
          12,
          Math.min(mapHeight - tooltipHeight - 12, midY + 14),
        )

        return (
          <g
            aria-label={`${sourceConcept?.labelZh}到${targetConcept?.labelZh}，${relationSemanticLabels[semantic]}，${relationTypeLabels[edge.type]}。${edge.description}`}
            className={[
              'relation',
              `relation--${semantic}`,
              isConnected || isInspected ? 'is-active' : '',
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
            <line
              className="relation__hit"
              x1={startX}
              x2={endX}
              y1={startY}
              y2={endY}
            />
            {emphasizeConnected && isConnected && (
              <line
                aria-hidden="true"
                className="relation__backdrop"
                x1={startX}
                x2={endX}
                y1={startY}
                y2={endY}
              />
            )}
            <line
              className="relation__line"
              markerEnd={`url(#relation-arrow-${semantic})`}
              x1={startX}
              x2={endX}
              y1={startY}
              y2={endY}
            />
            {revealState === 'revealing' && (
              <line
                className="relation__reveal-line"
                pathLength="1"
                style={{ animationDelay: `${600 + edgeIndex * 22}ms` }}
                x1={startX}
                x2={endX}
                y1={startY}
                y2={endY}
              />
            )}
            {showInlineLabels &&
              centerDistance >= minimumInlineLabelDistance &&
              isConnected &&
              !isInspected && (
              <g className="relation__label" transform={`translate(${midX} ${midY})`}>
                <rect
                  height={emphasizeConnected ? 30 : 22}
                  rx={emphasizeConnected ? 15 : 11}
                  width={emphasizeConnected ? 112 : 84}
                  x={emphasizeConnected ? -56 : -42}
                  y={emphasizeConnected ? -15 : -11}
                />
                <text dy="0.35em" textAnchor="middle">
                  {relationSemanticLabels[semantic]}
                </text>
              </g>
            )}
            {isInspected && (
              <foreignObject
                className="map-popover relation-popover"
                height={tooltipHeight}
                pointerEvents="none"
                width={tooltipWidth}
                x={tooltipX}
                y={tooltipY}
              >
                <div>
                  <p>
                    {relationSemanticEnglishLabels[semantic]} ·{' '}
                    {relationSemanticLabels[semantic]} · {relationTypeLabels[edge.type]}
                  </p>
                  <h3>
                    {sourceConcept?.labelEn.toUpperCase()}
                    <span aria-hidden="true"> → </span>
                    {targetConcept?.labelEn.toUpperCase()}
                  </h3>
                  <p>{sourceConcept?.labelZh} → {targetConcept?.labelZh}</p>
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
