import type { NodeConcept } from '../types/concept.ts'
import type { MapNode } from '../types/map.ts'

const stageLabels = {
  labor: 'Labor · 生命必然性',
  work: 'Work · 人工世界',
  action: 'Action · 公共行动',
} as const

type ConceptTooltipProps = {
  concept: NodeConcept
  node: MapNode
  mapWidth: number
}

export function ConceptTooltip({ concept, node, mapWidth }: ConceptTooltipProps) {
  const x = node.x > mapWidth * 0.72
    ? node.x - node.radius - 274
    : node.x + node.radius + 14
  const y = Math.max(92, Math.min(520, node.y - 64))

  return (
    <foreignObject
      className="concept-tooltip"
      height="154"
      pointerEvents="none"
      width="260"
      x={x}
      y={y}
    >
      <div>
        <p>{stageLabels[concept.primaryStage]}</p>
        <h3 lang="en">
          {concept.labelEn.toUpperCase()}{' '}
          <span lang="zh-CN">{concept.labelZh}</span>
        </h3>
        <div>{concept.definition}</div>
      </div>
    </foreignObject>
  )
}
