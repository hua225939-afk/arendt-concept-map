import { useState } from 'react'
import type { NodeConcept } from '../types/concept.ts'
import type { MapNode } from '../types/map.ts'
import {
  focusStageAnchorRatios,
  getStageWeightedX,
  getTrajectoryY,
  mapHeight,
} from '../utils/layoutConcepts.ts'

type PositionTrajectoryLayerProps = {
  concepts: readonly NodeConcept[]
  nodesById: ReadonlyMap<string, MapNode>
  selectedConceptId: string | null
  showAll: boolean
  width: number
  focusMode: boolean
}

export function PositionTrajectoryLayer({
  concepts,
  nodesById,
  selectedConceptId,
  showAll,
  width,
  focusMode,
}: PositionTrajectoryLayerProps) {
  const [activeTrajectoryId, setActiveTrajectoryId] = useState<string | null>(null)
  const visibleConcepts = showAll
    ? concepts
    : concepts.filter((concept) => concept.id === selectedConceptId)

  return (
    <g className="trajectory-layer">
      <defs>
        <marker
          id="trajectory-arrow"
          markerHeight="8"
          markerWidth="8"
          orient="auto"
          refX="7"
          refY="4"
          viewBox="0 0 8 8"
        >
          <path d="M0 0L8 4L0 8Z" />
        </marker>
        <filter id="normative-glow" height="180%" width="180%" x="-40%" y="-40%">
          <feGaussianBlur result="blur" stdDeviation="3" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {visibleConcepts.map((concept) => {
        const node = nodesById.get(concept.id)
        if (!node) return null

        const anchors = focusMode ? focusStageAnchorRatios : undefined
        const realityX = getStageWeightedX(
          concept.positionShift.realityWeights,
          width,
          anchors,
        )
        const normativeX = getStageWeightedX(
          concept.positionShift.normativeWeights,
          width,
          anchors,
        )
        const y = getTrajectoryY(concept, node)
        const normativeMatchesTheory =
          focusMode && Math.abs(normativeX - node.x) <= 12
        const targetX = normativeMatchesTheory ? node.x : normativeX
        const targetY = normativeMatchesTheory ? node.y : y
        const targetDx = targetX - realityX
        const targetDy = targetY - y
        const targetDistance = Math.hypot(targetDx, targetDy) || 1
        const lineEndX = normativeMatchesTheory
          ? targetX - (targetDx / targetDistance) * (node.radius + 12)
          : targetX
        const lineEndY = normativeMatchesTheory
          ? targetY - (targetDy / targetDistance) * (node.radius + 12)
          : targetY
        const isActive = activeTrajectoryId === concept.id
        const isMuted = activeTrajectoryId !== null && !isActive
        const tooltipWidth = 286
        const tooltipX = Math.max(
          10,
          Math.min(width - tooltipWidth - 10, (realityX + targetX) / 2 - tooltipWidth / 2),
        )
        const tooltipAnchorY = (y + targetY) / 2
        const tooltipY = tooltipAnchorY > mapHeight - 248
          ? tooltipAnchorY - 232
          : tooltipAnchorY + 18

        return (
          <g
            aria-label={`${concept.labelZh}的现实位置到应然方向。现实中通常如何理解：${concept.currentPosition} 为什么需要转向：${concept.positionShift.reason} 应然方向：${concept.desiredPosition}`}
            className={[
              'position-trajectory',
              isActive ? 'is-active' : '',
              isMuted ? 'is-muted' : '',
            ].filter(Boolean).join(' ')}
            key={concept.id}
            onBlur={() => setActiveTrajectoryId(null)}
            onFocus={() => setActiveTrajectoryId(concept.id)}
            onMouseEnter={() => setActiveTrajectoryId(concept.id)}
            onMouseLeave={() => setActiveTrajectoryId(null)}
            role="img"
            tabIndex={0}
          >
            <line
              className="position-trajectory__hit"
              x1={realityX}
              x2={lineEndX}
              y1={y}
              y2={lineEndY}
            />
            <line
              className="position-trajectory__line"
              markerEnd="url(#trajectory-arrow)"
              x1={realityX}
              x2={lineEndX}
              y1={y}
              y2={lineEndY}
            />
            <circle
              className="position-trajectory__reality"
              cx={realityX}
              cy={y}
              r="7"
            />
            {normativeMatchesTheory ? (
              <circle
                className="position-trajectory__normative-ring"
                cx={node.x}
                cy={node.y}
                filter="url(#normative-glow)"
                r={node.radius + 10}
              />
            ) : (
              <circle
                className="position-trajectory__normative"
                cx={normativeX}
                cy={y}
                filter="url(#normative-glow)"
                r="6"
              />
            )}
            {isActive && (
              <foreignObject
                className="map-popover"
                height="228"
                pointerEvents="none"
                width={tooltipWidth}
                x={tooltipX}
                y={tooltipY}
              >
                <div>
                  <p>现实位置 → 应然方向</p>
                  <h3>{concept.labelZh} <span lang="en">{concept.labelEn}</span></h3>
                  <dl className="trajectory-explanation">
                    <div><dt>现实中通常如何理解</dt><dd>{concept.currentPosition}</dd></div>
                    <div><dt>为什么需要转向</dt><dd>{concept.positionShift.reason}</dd></div>
                    <div><dt>应然方向指向什么</dt><dd>{concept.desiredPosition}</dd></div>
                  </dl>
                </div>
              </foreignObject>
            )}
          </g>
        )
      })}
    </g>
  )
}
