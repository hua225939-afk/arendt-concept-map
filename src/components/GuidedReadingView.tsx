import type { Concept } from '../types/concept.ts'

const guideSteps: Array<{
  ids: string[]
  title?: string
  summary?: string
}> = [
  {
    ids: ['world'],
  },
  {
    ids: ['labor'],
    title: 'Labor',
    summary: '生命必然性，以及生命循环与世界持久性的张力。',
  },
  {
    ids: ['work'],
    title: 'Work',
    summary: '通过制造相对持久的人工物建造世界。',
  },
  {
    ids: ['action'],
    title: 'Action',
    summary: '不同的人在共同世界中显现、言说并开始新事物。',
  },
  {
    ids: ['fabrication', 'homo-faber'],
    title: 'Fabrication / Homo Faber',
    summary: '制造如何建造世界，又如何产生工具化风险。',
  },
  {
    ids: ['equality', 'human-rights'],
    title: 'Equality / Human Rights',
    summary: '谁能够在共同世界中获得位置并使自己的意见产生效力。',
  },
  {
    ids: ['freedom', 'politics'],
    title: 'Freedom / Politics',
    summary: '自由如何在公共行动中获得现实。',
  },
  {
    ids: ['history', 'humanity'],
    title: 'History / Humanity',
    summary: '人的行动如何被保存、讲述并进入代际世界。',
  },
  {
    ids: ['evil'],
    title: 'Evil',
    summary: '世界、权利、判断和自发性如何被制度性摧毁。',
  },
]

type GuidedReadingViewProps = {
  conceptsById: ReadonlyMap<string, Concept>
  onSelect: (conceptId: string) => void
}

export function GuidedReadingView({
  conceptsById,
  onSelect,
}: GuidedReadingViewProps) {
  const world = conceptsById.get('world')

  return (
    <main className="guided-reading">
      <header className="page-header">
        <p className="page-header__eyebrow">Guided Reading · Nine Entries</p>
        <h1>从世界进入积极生活</h1>
        <p className="page-header__summary">
          {world?.arendtView[0]}
        </p>
      </header>
      <ol className="guided-reading__steps">
        {guideSteps.map((step, index) => {
          const primaryConcept = conceptsById.get(step.ids[0])
          const title = step.title ?? primaryConcept?.labelEn ?? ''
          const summary = step.summary ?? primaryConcept?.definition ?? ''

          return (
          <li key={title}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <div>
              <h2>{title}</h2>
              <p>{summary}</p>
              <div>
                {step.ids.map((id) => {
                  const concept = conceptsById.get(id)
                  if (!concept) return null
                  return (
                    <button
                      data-concept-trigger={id}
                      key={id}
                      onClick={() => onSelect(id)}
                      type="button"
                    >
                      {concept.labelEn} <small>{concept.labelZh}</small>
                    </button>
                  )
                })}
              </div>
            </div>
          </li>
          )
        })}
      </ol>
    </main>
  )
}
