import type { Stage } from '../types/concept.ts'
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
}

export function TheoryAxis({
  width,
  anchors = stageAnchorRatios,
}: TheoryAxisProps) {
  const thirds = width / 3

  return (
    <g className="theory-axis" aria-hidden="true">
      {stages.map((stage, index) => (
        <rect
          className={`theory-zone theory-zone--${stage.id}`}
          height="700"
          key={stage.id}
          width={thirds}
          x={thirds * index}
          y="0"
        />
      ))}

      <line className="theory-axis__line" x1={width * 0.06} x2={width * 0.94} y1={axisY} y2={axisY} />

      {stages.map((stage) => {
        const x = width * anchors[stage.id]
        return (
          <g className="theory-axis__label" key={stage.id} transform={`translate(${x} 52)`}>
            <text className="theory-axis__condition" textAnchor="middle">
              {stage.condition}
            </text>
            <text className="theory-axis__stage" textAnchor="middle" y="24">
              {stage.label}
            </text>
            <text className="theory-axis__stage-zh" textAnchor="middle" y="43">
              {stage.labelZh}
            </text>
            <text className="theory-axis__description" textAnchor="middle" y="60">
              {stage.description}
            </text>
          </g>
        )
      })}
    </g>
  )
}
