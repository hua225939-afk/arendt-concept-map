import type { Stage } from '../types/concept.ts'
import type { MapRevealState } from './ConceptNode.tsx'
import {
  axisY,
  stageAnchorRatios,
  type StageAnchorRatios,
} from '../utils/layoutConcepts.ts'

const stages: Array<{
  id: Stage
  label: string
  labelZh: string
  condition: string
  description: string
}> = [
  {
    id: 'labor',
    label: 'Labor',
    labelZh: '劳动',
    condition: '生命必然性',
    description: '循环 · 消耗',
  },
  {
    id: 'work',
    label: 'Work',
    labelZh: '工作',
    condition: '人工世界',
    description: '制造 · 工具性',
  },
  {
    id: 'action',
    label: 'Action',
    labelZh: '行动',
    condition: '公共行动',
    description: '复数性 · 言说 · 新开端',
  },
]

type TheoryAxisProps = {
  width: number
  anchors?: StageAnchorRatios
  revealState?: MapRevealState
}

export function TheoryAxis({
  width,
  anchors = stageAnchorRatios,
  revealState = 'visible',
}: TheoryAxisProps) {
  return (
    <g
      className={`theory-axis theory-axis--${revealState}`}
      aria-hidden="true"
    >
      <line className="theory-axis__line" x1={width * 0.06} x2={width * 0.94} y1={axisY} y2={axisY} />

      {stages.map((stage) => {
        const x = width * anchors[stage.id]
        return (
          <g
            className={`theory-axis__label theory-axis__label--${stage.id}`}
            key={stage.id}
            transform={`translate(${x} 19)`}
          >
            <text className="theory-axis__condition" textAnchor="middle">
              {stage.condition}
            </text>
            <text className="theory-axis__stage" textAnchor="middle" y="36">
              {stage.label}
            </text>
            <text className="theory-axis__stage-zh" textAnchor="middle" y="60">
              {stage.labelZh}
            </text>
            <text className="theory-axis__description" textAnchor="middle" y="80">
              {stage.description}
            </text>
          </g>
        )
      })}
    </g>
  )
}
