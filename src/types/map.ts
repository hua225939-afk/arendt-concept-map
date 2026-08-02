import type { SimulationNodeDatum } from 'd3'
import type { RelationType } from './concept.ts'

export type ViewMode = 'map' | 'guide' | 'list' | 'conclusion'

export type RelationSemantic =
  | 'foundation-condition'
  | 'realization-support'
  | 'construction-stability'
  | 'tension-transition'
  | 'destruction-risk'

export type MapNode = SimulationNodeDatum & {
  conceptId: string
  targetX: number
  targetY: number
  radius: number
  halfWidth: number
  halfHeight: number
  collisionRadius: number
  x: number
  y: number
}

export type MapEdge = {
  id: string
  sourceId: string
  targetId: string
  type: RelationType
  description: string
  tier?: 1 | 2
}

export const relationTypeLabels: Record<RelationType, string> = {
  responds_to: '回应',
  cycles_with: '循环关联',
  mode_of: '属于',
  agent_of: '行动主体',
  stabilizes: '稳定',
  conditioned_by: '以此为条件',
  appears_through: '通过…显现',
  enables: '使…成为可能',
  secures_position_for: '保障位置',
  actualizes: '实现',
  generates: '生成',
  preserves_meaning_of: '保存意义',
  emerges_through: '经由…形成',
  cultivates: '培育',
  destroys: '摧毁',
  deprives: '剥夺',
  risks_corrupting: '可能使其退化',
  can_support: '可以支持',
  in_tension_with: '形成张力',
  shifts_toward: '转向',
  can_regress_to: '可能退化为',
  threatens: '威胁',
  builds: '建造',
  grounds: '奠定场域',
  renews: '更新',
  supports: '维持',
}
