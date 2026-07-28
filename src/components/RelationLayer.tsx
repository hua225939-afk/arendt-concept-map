import type { Concept } from '../types/concept.ts'
import { relationTypeLabels, type MapEdge, type MapNode } from '../types/map.ts'

type RelationLayerProps = {
  conceptsById: ReadonlyMap<string, Concept>
  edges: readonly MapEdge[]
  nodesById: ReadonlyMap<string, MapNode>
  activeId: string | null
}

export function RelationLayer({
  conceptsById,
  edges,
  nodesById,
  activeId,
}: RelationLayerProps) {
  return (
    <g className="relation-layer">
      <defs>
        <marker
          id="relation-arrow"
          markerHeight="8"
          markerWidth="8"
          orient="auto"
          refX="7"
          refY="4"
          viewBox="0 0 8 8"
        >
          <path d="M0 0L8 4L0 8Z" />
        </marker>
      </defs>

      {edges.map((edge) => {
        const source = nodesById.get(edge.sourceId)
        const target = nodesById.get(edge.targetId)
        if (!source || !target) return null

        const isActive =
          activeId === edge.sourceId ||
          activeId === edge.targetId
        const dx = target.x - source.x
        const dy = target.y - source.y
        const distance = Math.hypot(dx, dy) || 1
        const startX = source.x + (dx / distance) * source.radius
        const startY = source.y + (dy / distance) * source.radius
        const endX = target.x - (dx / distance) * (target.radius + 8)
        const endY = target.y - (dy / distance) * (target.radius + 8)
        const midX = (startX + endX) / 2
        const midY = (startY + endY) / 2
        const sourceConcept = conceptsById.get(edge.sourceId)
        const targetConcept = conceptsById.get(edge.targetId)

        return (
          <g
            className={`relation ${isActive ? 'is-active' : 'is-muted'}`}
            key={edge.id}
          >
            <title>
              {sourceConcept?.labelZh} {relationTypeLabels[edge.type]}{' '}
              {targetConcept?.labelZh}：{edge.description}
            </title>
            <line
              markerEnd="url(#relation-arrow)"
              x1={startX}
              x2={endX}
              y1={startY}
              y2={endY}
            />
            {isActive && (
              <g className="relation__label" transform={`translate(${midX} ${midY})`}>
                <rect height="22" rx="11" width="76" x="-38" y="-11" />
                <text dy="0.35em" textAnchor="middle">
                  {relationTypeLabels[edge.type]}
                </text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}
