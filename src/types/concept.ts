export type Stage = 'labor' | 'work' | 'action'

export type ConceptKind =
  | 'meta-foundation'
  | 'foundation'
  | 'concept'
  | 'structural'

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
  | 'in_tension_with'
  | 'shifts_toward'
  | 'can_regress_to'
  | 'threatens'
  | 'builds'
  | 'grounds'
  | 'renews'
  | 'supports'

export type StageWeights = Record<Stage, number>

export type VisualType = 'foundation-node' | 'concept-node' | 'structural-node'

export type PositionShift = {
  realityWeights: StageWeights
  normativeWeights: StageWeights
  reason: string
}

export type Relation = {
  targetId: string
  type: RelationType
  description: string
  tier?: 1 | 2
}

export type DetailTone = Stage | 'risk' | 'new' | 'neutral'

export type RichTextSegment = {
  text: string
  tone?: DetailTone
}

export type RichText = RichTextSegment[]

export type ArgumentNodeRole =
  | 'core'
  | 'arendt'
  | 'author'
  | 'other-theory'
  | 'mechanism'
  | 'my-reasoning'
  | 'tension'
  | 'conclusion'
  | 'open-question'

export type ArgumentNodeLevel = 'core' | 'primary' | 'secondary' | 'outcome'

export type ArgumentTopology =
  | 'layered'
  | 'contrast'
  | 'convergence'
  | 'causal'
  | 'feedback'
  | 'fork-join'

export type MindMapNode = {
  id: string
  title: string
  detail?: string
  tone?: DetailTone
  emphasis?: boolean
  role?: ArgumentNodeRole
  level?: ArgumentNodeLevel
  position?: {
    column: number
    row: number
    span?: number
  }
}

export type MindMapEdge = {
  from: string
  to: string
  label?: string
  tone?: DetailTone
}

export type ArgumentMapLayout = {
  topology: ArgumentTopology
  columns: number
  rows: number
}

export type ConceptCaseImage = {
  src?: string
  alt: string
  caption: string
  sourceLabel: string
  sourcePage?: string
}

export type ConceptDetailV2 = {
  conceptAnalysis: RichText[]
  originalStatement: {
    quote: string
    translation?: string
    source: string
  }
  theoreticalPosition: {
    label: string
    weights: StageWeights
    reason: string
  }
  argumentLogic: {
    nodes: MindMapNode[]
    edges: MindMapEdge[]
    layout?: ArgumentMapLayout
    keywords: Array<{ text: string; tone: DetailTone }>
    footnotes?: Array<{ term: string; definition: string }>
  }
  personalReflection: {
    question: string
    nodes: MindMapNode[]
    edges: MindMapEdge[]
    layout?: ArgumentMapLayout
    conclusion: RichText
  }
  caseAnalysis: Array<{
    title: string
    summary: string
    correspondence: string
    issue: string
    image: ConceptCaseImage
  }>
  sources: string[]
}

type ConceptBase = {
  id: string
  labelEn: string
  labelZh: string
  index: number
  definition: string
  arendtView: string[]
  designExtension: string[]
  currentPosition: string
  desiredPosition: string
  reflection: string
  caseStudy: string
  visualizationHint: string
  sources: string[]
  relations: Relation[]
  detailV2?: ConceptDetailV2
}

export type WorldDetail = {
  natureDistinction: {
    earthNature: string[]
    world: string[]
    example: string
  }
  layers: Array<{
    title: string
    paragraphs: string[]
    points?: string[]
  }>
  activityRelations: Array<{
    conceptId: 'labor' | 'work' | 'action'
    purpose: string
    relation: string
    description: string
  }>
  plazaCase: string[]
  worldlessness: {
    definition: string
    manifestations: string[]
    humanRightsNote: string
  }
  designLayers: Array<{
    title: string
    introduction: string
    questions: string[]
  }>
  relatedConceptIds: {
    primary: string[]
    secondary: string[]
  }
  visualizationExtension: {
    component: string
    status: 'reserved'
    data: {
      object: string
      perspectives: string[]
      modes: string[]
    }
  }
}

export type NodeConcept = ConceptBase & {
  kind: Exclude<ConceptKind, 'meta-foundation'>
  displayMode?: 'node'
  primaryStage: Stage
  stageWeights: StageWeights
  positionShift: PositionShift
  visualType: VisualType
}

export type MetaFoundationConcept = ConceptBase & {
  kind: 'meta-foundation'
  displayMode: 'field'
  visualType: 'meta-foundation-field'
  worldDetail: WorldDetail
}

export type Concept = NodeConcept | MetaFoundationConcept

export function isNodeConcept(concept: Concept): concept is NodeConcept {
  return concept.kind !== 'meta-foundation'
}
