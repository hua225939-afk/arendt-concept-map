import type { Concept, ConceptKind, Stage } from '../types/concept.ts'

const kindLabels: Record<ConceptKind, string> = {
  'meta-foundation': '总体场域',
  foundation: '基础概念',
  concept: '正式概念',
  structural: '结构性节点',
}

const stageLabels: Record<Stage, string> = {
  labor: 'Labor',
  work: 'Work',
  action: 'Action',
}

type ConceptCardProps = {
  concept: Concept
  onSelect?: (conceptId: string) => void
}

function formatWeight(weight: number): string {
  return `${(weight * 100).toFixed(1)}%`
}

export function ConceptCard({ concept, onSelect }: ConceptCardProps) {
  return (
    <article className="concept-card">
      <header className="concept-card__header">
        <span className="concept-card__index">
          {String(concept.index).padStart(2, '0')}
        </span>
        <span className={`concept-card__kind concept-card__kind--${concept.kind}`}>
          {kindLabels[concept.kind]}
        </span>
      </header>

      <div className="concept-card__title">
        <h3>{concept.labelZh}</h3>
        <p lang="en">{concept.labelEn}</p>
      </div>

      <p className="concept-card__definition">{concept.definition}</p>

      <dl className="concept-card__details">
        <div>
          <dt>主要理论区域</dt>
          <dd>
            {concept.kind === 'meta-foundation'
              ? '元地基场域'
              : stageLabels[concept.primaryStage]}
          </dd>
        </div>
        <div>
          <dt>现实位置</dt>
          <dd>{concept.currentPosition}</dd>
        </div>
        <div>
          <dt>应然方向</dt>
          <dd>{concept.desiredPosition}</dd>
        </div>
      </dl>

      {concept.kind === 'meta-foundation' ? (
        <p className="concept-card__field-note">
          不参加 Labor、Work、Action 权重定位，也不进入普通气泡模拟。
        </p>
      ) : (
        <div className="concept-card__weights" aria-label="Labor、Work、Action 阶段权重">
          {Object.entries(stageLabels).map(([stage, label]) => {
            const stageKey = stage as Stage
            const weight = concept.stageWeights[stageKey]

            return (
              <div className="weight" key={stage}>
                <div className="weight__label">
                  <span>{label}</span>
                  <span>{formatWeight(weight)}</span>
                </div>
                <div className="weight__track" aria-hidden="true">
                  <span style={{ width: `${weight * 100}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="concept-card__sources">
        <h4>出处</h4>
        <ul>
          {concept.sources.map((source) => (
            <li key={source}>{source}</li>
          ))}
        </ul>
      </div>
      {onSelect && (
        <button
          className="concept-card__action"
          data-concept-trigger={concept.id}
          onClick={() => onSelect(concept.id)}
          type="button"
        >
          查看完整概念与关系
        </button>
      )}
    </article>
  )
}
