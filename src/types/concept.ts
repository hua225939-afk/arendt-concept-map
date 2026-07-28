export type Stage = 'labor' | 'work' | 'action'

export type ConceptKind = 'foundation' | 'concept' | 'structural'

export type RelationType =
  | 'responds_to'
  | 'cycles_with'
  | 'mode_of'
  | 'agent_of'
  | 'stabilizes'
  | 'conditioned_by'
  | 'appears_through'
  | 'enables'
  | 'secures_position_for'
  | 'actualizes'
  | 'generates'
  | 'preserves_meaning_of'
  | 'emerges_through'
  | 'cultivates'
  | 'destroys'
  | 'deprives'
  | 'risks_corrupting'
  | 'can_support'

export type StageWeights = Record<Stage, number>

export type VisualType = 'foundation-node' | 'concept-node' | 'structural-node'

export type Relation = {
  targetId: string
  type: RelationType
  description: string
}

export type Concept = {
  id: string
  labelEn: string
  labelZh: string
  index: number
  kind: ConceptKind
  definition: string
  primaryStage: Stage
  stageWeights: StageWeights
  visualType: VisualType
  arendtView: string[]
  designExtension: string[]
  currentPosition: string
  desiredPosition: string
  reflection: string
  caseStudy: string
  visualizationHint: string
  sources: string[]
  relations: Relation[]
}
