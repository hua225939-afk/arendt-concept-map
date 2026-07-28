import type { RelationType } from '../types/concept.ts'
import type { RelationSemantic } from '../types/map.ts'

export const relationSemanticLabels: Record<RelationSemantic, string> = {
  'foundation-condition': '基础与条件',
  'realization-support': '实现与支持',
  'construction-stability': '建造与稳定',
  'tension-transition': '张力与转向',
  'destruction-risk': '破坏与风险',
}

export const relationSemanticEnglishLabels: Record<RelationSemantic, string> = {
  'foundation-condition': 'FOUNDATION & CONDITION',
  'realization-support': 'REALIZATION & SUPPORT',
  'construction-stability': 'CONSTRUCTION & STABILITY',
  'tension-transition': 'TENSION & TRANSITION',
  'destruction-risk': 'DESTRUCTION & RISK',
}

export const relationSemanticByType: Record<RelationType, RelationSemantic> = {
  responds_to: 'foundation-condition',
  conditioned_by: 'foundation-condition',
  enables: 'foundation-condition',
  secures_position_for: 'foundation-condition',
  appears_through: 'realization-support',
  actualizes: 'realization-support',
  emerges_through: 'realization-support',
  cultivates: 'realization-support',
  can_support: 'realization-support',
  mode_of: 'construction-stability',
  agent_of: 'construction-stability',
  stabilizes: 'construction-stability',
  generates: 'construction-stability',
  preserves_meaning_of: 'construction-stability',
  cycles_with: 'tension-transition',
  in_tension_with: 'tension-transition',
  shifts_toward: 'tension-transition',
  can_regress_to: 'tension-transition',
  destroys: 'destruction-risk',
  deprives: 'destruction-risk',
  risks_corrupting: 'destruction-risk',
  threatens: 'destruction-risk',
  builds: 'construction-stability',
  grounds: 'foundation-condition',
  renews: 'realization-support',
  supports: 'realization-support',
}
