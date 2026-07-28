import type { KeyboardEvent } from 'react'
import type { Concept } from '../types/concept.ts'
import type { MapNode } from '../types/map.ts'

type ConceptNodeProps = {
  concept: Concept
  node: MapNode
  isSelected: boolean
  isRelated: boolean
  isHovered: boolean
  isDimmed: boolean
  onHover: (conceptId: string | null) => void
  onSelect: (conceptId: string) => void
  onNavigate: (conceptId: string, key: string) => void
}

const stageColors = {
  labor: '#b85f4a',
  work: '#547b70',
  action: '#5d67a7',
} as const

export function ConceptNode({
  concept,
  node,
  isSelected,
  isRelated,
  isHovered,
  isDimmed,
  onHover,
  onSelect,
  onNavigate,
}: ConceptNodeProps) {
  const circumference = 2 * Math.PI * (node.radius + 5)
  const weights = [
    ['labor', concept.stageWeights.labor],
    ['work', concept.stageWeights.work],
    ['action', concept.stageWeights.action],
  ] as const
  let offset = 0

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(concept.id)
      return
    }

    if (event.key.startsWith('Arrow')) {
      event.preventDefault()
      onNavigate(concept.id, event.key)
    }
  }

  return (
    <g
      aria-label={`${concept.labelZh}，${concept.labelEn}。主要理论区域 ${concept.primaryStage}。Labor ${(concept.stageWeights.labor * 100).toFixed(0)}%，Work ${(concept.stageWeights.work * 100).toFixed(0)}%，Action ${(concept.stageWeights.action * 100).toFixed(0)}%。`}
      aria-pressed={isSelected}
      className={[
        'concept-node',
        `concept-node--${concept.kind}`,
        isSelected ? 'is-selected' : '',
        isRelated ? 'is-related' : '',
        isHovered ? 'is-hovered' : '',
        isDimmed ? 'is-dimmed' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-node-id={concept.id}
      onBlur={() => onHover(null)}
      onClick={() => onSelect(concept.id)}
      onFocus={() => onHover(concept.id)}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover(concept.id)}
      onMouseLeave={() => onHover(null)}
      role="button"
      tabIndex={0}
      transform={`translate(${node.x} ${node.y})`}
    >
      <circle className="concept-node__halo" r={node.radius + 10} />
      <circle className="concept-node__body" r={node.radius} />

      {weights.map(([stage, weight]) => {
        const dashLength = circumference * weight
        const dashOffset = -offset
        offset += dashLength
        return (
          <circle
            className="concept-node__weight-ring"
            cx="0"
            cy="0"
            fill="none"
            key={stage}
            r={node.radius + 5}
            stroke={stageColors[stage]}
            strokeDasharray={`${dashLength} ${circumference - dashLength}`}
            strokeDashoffset={dashOffset}
            strokeWidth="3"
            transform="rotate(-90)"
          />
        )
      })}

      <text className="concept-node__zh" textAnchor="middle" y="-2">
        {concept.labelZh}
      </text>
      <text className="concept-node__en" textAnchor="middle" y="17">
        {concept.labelEn}
      </text>
    </g>
  )
}

