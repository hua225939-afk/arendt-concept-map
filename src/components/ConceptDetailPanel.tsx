import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { Concept, Stage } from '../types/concept.ts'

const stageLabels: Record<Stage, string> = {
  labor: 'Labor · 生命必然性',
  work: 'Work · 人工世界',
  action: 'Action · 公共行动',
}

type ConceptDetailPanelProps = {
  concept: Concept
  onClose: () => void
}

export function ConceptDetailPanel({
  concept,
  onClose,
}: ConceptDetailPanelProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [concept.id])

  return (
    <motion.aside
      animate={{ opacity: 1, x: 0 }}
      aria-label={`${concept.labelZh}概念详情`}
      className="concept-detail concept-detail--basic"
      exit={{ opacity: 0, x: reducedMotion ? 0 : 28 }}
      initial={{ opacity: 0, x: reducedMotion ? 0 : 28 }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
      role="dialog"
      transition={{ duration: reducedMotion ? 0 : 0.22 }}
    >
      <header className="concept-detail__header">
        <div>
          <p>{String(concept.index).padStart(2, '0')} · {stageLabels[concept.primaryStage]}</p>
          <h2>{concept.labelZh}</h2>
          <span lang="en">{concept.labelEn}</span>
        </div>
        <button
          aria-label="关闭概念详情"
          className="icon-button"
          onClick={onClose}
          ref={closeButtonRef}
          type="button"
        >
          ×
        </button>
      </header>

      <p className="concept-detail__definition">{concept.definition}</p>

      <section>
        <h3>主要理论位置</h3>
        <p className="primary-position">{stageLabels[concept.primaryStage]}</p>
      </section>

      <div className="basic-position-grid">
        <section>
          <h3>现实位置</h3>
          <p>{concept.currentPosition}</p>
        </section>
        <section>
          <h3>应然方向</h3>
          <p>{concept.desiredPosition}</p>
        </section>
      </div>

      <section>
        <h3>书籍与页码出处</h3>
        <ol className="source-list">
          {concept.sources.map((source) => <li key={source}>{source}</li>)}
        </ol>
      </section>
    </motion.aside>
  )
}

