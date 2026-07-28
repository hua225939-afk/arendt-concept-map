import { useEffect, useMemo, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  relationSemanticByType,
  relationSemanticLabels,
} from '../data/relationSemantics.ts'
import type { Concept, Stage } from '../types/concept.ts'
import { relationTypeLabels, type MapEdge } from '../types/map.ts'

const stageLabels: Record<Stage, string> = {
  labor: 'Labor · 生命必然性',
  work: 'Work · 人工世界',
  action: 'Action · 公共行动',
}

const shortStageLabels: Record<Stage, string> = {
  labor: 'Labor',
  work: 'Work',
  action: 'Action',
}

const stages: Stage[] = ['labor', 'work', 'action']

function SectionTitle({ en, zh }: { en: string; zh: string }) {
  return (
    <h3>
      <span>{en}</span>
      <small>{zh}</small>
    </h3>
  )
}

type ConceptDetailPanelProps = {
  concept: Concept
  conceptsById: ReadonlyMap<string, Concept>
  edges: readonly MapEdge[]
  canGoBack: boolean
  onBack: () => void
  onClose: () => void
  onSelectRelated: (conceptId: string) => void
}

export function ConceptDetailPanel({
  concept,
  conceptsById,
  edges,
  canGoBack,
  onBack,
  onClose,
  onSelectRelated,
}: ConceptDetailPanelProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const reducedMotion = useReducedMotion()
  const related = useMemo(
    () => edges.flatMap((edge) => {
      if (edge.sourceId !== concept.id && edge.targetId !== concept.id) return []
      const isOutgoing = edge.sourceId === concept.id
      const relatedId = isOutgoing ? edge.targetId : edge.sourceId
      const relatedConcept = conceptsById.get(relatedId)
      return relatedConcept ? [{ edge, isOutgoing, relatedConcept }] : []
    }),
    [concept.id, conceptsById, edges],
  )

  useEffect(() => {
    titleRef.current?.focus()
  }, [concept.id])

  return (
    <motion.aside
      animate={{ opacity: 1, x: 0 }}
      aria-describedby="concept-detail-definition"
      aria-labelledby="concept-detail-title"
      className="concept-detail"
      exit={{ opacity: 0, x: reducedMotion ? 0 : 28 }}
      initial={{ opacity: 0, x: reducedMotion ? 0 : 28 }}
      role="region"
      transition={{ duration: reducedMotion ? 0 : 0.22 }}
    >
      <header className="concept-detail__header">
        <div className="concept-detail__identity">
          <span aria-label={`英文首字母索引 ${concept.labelEn.charAt(0)}`} className="concept-detail__letter">
            {concept.labelEn.charAt(0)}
          </span>
          <div>
            <p>{String(concept.index).padStart(2, '0')} · {stageLabels[concept.primaryStage]}</p>
            <h2 id="concept-detail-title" lang="en" ref={titleRef} tabIndex={-1}>
              {concept.labelEn.toUpperCase()}
            </h2>
            <span className="concept-detail__title-zh">{concept.labelZh}</span>
          </div>
        </div>
        <button
          aria-label="CLOSE DETAILS / 关闭详情并返回全图"
          className="icon-button"
          onClick={onClose}
          type="button"
        >
          ×
        </button>
      </header>

      <p className="concept-detail__definition" id="concept-detail-definition">
        {concept.definition}
      </p>

      <section>
        <SectionTitle en="THEORETICAL POSITION" zh="主要理论位置" />
        <p className="primary-position">{stageLabels[concept.primaryStage]}</p>
        <div className="detail-weights" aria-label="Labor、Work、Action 阶段权重">
          {stages.map((stage) => {
            const weight = concept.stageWeights[stage]
            return (
              <div className={`detail-weight detail-weight--${stage}`} key={stage}>
                <div>
                  <span>{shortStageLabels[stage]}</span>
                  <span>{(weight * 100).toFixed(0)}%</span>
                </div>
                <span aria-hidden="true"><i style={{ width: `${weight * 100}%` }} /></span>
              </div>
            )
          })}
        </div>
        <p className="detail-weights__note">
          权重用于表达三种活动维度的定性关系，不代表价值等级。
        </p>
      </section>

      <section>
        <SectionTitle en="ARENDT'S ACCOUNT" zh="阿伦特原始论述" />
        <ul>
          {concept.arendtView.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <section>
        <SectionTitle en="DESIGN EXTENSION" zh="设计引申" />
        <ul>
          {concept.designExtension.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <div className="basic-position-grid">
        <section>
          <SectionTitle en="CURRENT CONDITION" zh="现实位置" />
          <p>{concept.currentPosition}</p>
        </section>
        <section>
          <SectionTitle en="NORMATIVE DIRECTION" zh="应然方向" />
          <p>{concept.desiredPosition}</p>
        </section>
      </div>
      <p className="position-shift-reason">
        <strong>WHY SHIFT <small>转向原因</small></strong>
        {concept.positionShift.reason}
      </p>

      <section>
        <SectionTitle en="REFLECTION" zh="个人思考" />
        <blockquote>{concept.reflection}</blockquote>
      </section>

      <section>
        <SectionTitle en="CASE STUDY" zh="设计案例" />
        <p>{concept.caseStudy}</p>
      </section>

      <section>
        <SectionTitle en="RELATED CONCEPTS" zh="相关概念" />
        <div className="related-concepts">
          {related.map(({ edge, isOutgoing, relatedConcept }) => {
            const semantic = relationSemanticByType[edge.type]
            return (
              <button
                key={edge.id}
                onClick={() => onSelectRelated(relatedConcept.id)}
                type="button"
              >
                <span>
                  {isOutgoing ? `${concept.labelEn.toUpperCase()} → ` : `${concept.labelEn.toUpperCase()} ← `}
                  <strong>{relatedConcept.labelEn.toUpperCase()}</strong>
                </span>
                <small>
                  {relatedConcept.labelZh} · {relationSemanticLabels[semantic]} · {relationTypeLabels[edge.type]}
                </small>
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <SectionTitle en="SOURCES" zh="出处" />
        <ol className="source-list">
          {concept.sources.map((source) => <li key={source}>{source}</li>)}
        </ol>
      </section>

      <footer className="concept-detail__footer">
        <button disabled={!canGoBack} onClick={onBack} type="button">
          ← PREVIOUS CONCEPT <small>上一个概念</small>
        </button>
        <button onClick={onClose} type="button">
          RETURN TO MAP <small>返回全图</small>
        </button>
      </footer>
    </motion.aside>
  )
}
