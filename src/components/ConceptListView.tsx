import { useState } from 'react'
import type { Concept, ConceptKind } from '../types/concept.ts'
import { ConceptCard } from './ConceptCard.tsx'

const groups: Array<{
  kind: ConceptKind
  title: string
  description?: string
}> = [
  {
    kind: 'meta-foundation',
    title: '元地基场域',
  },
  {
    kind: 'foundation',
    title: '理论地基',
    description: 'Labor、Work、Action 构成积极生活的三种根本活动。',
  },
  {
    kind: 'concept',
    title: '正式概念',
    description: '八个重点词条连接阿伦特原始概念与当代设计延展。',
  },
  {
    kind: 'structural',
    title: '结构性节点',
    description: '用于组织概念关系的共同背景与政治区域。',
  },
]

type ConceptListViewProps = {
  concepts: readonly Concept[]
  onSelect: (conceptId: string) => void
}

export function ConceptListView({ concepts, onSelect }: ConceptListViewProps) {
  const [query, setQuery] = useState('')
  const world = concepts.find((concept) => concept.id === 'world')
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filteredConcepts = normalizedQuery
    ? concepts.filter((concept) => {
        const detailText = concept.detailV2
          ? [JSON.stringify(concept.detailV2)]
          : []
        return [
          concept.labelEn,
          concept.labelZh,
          concept.definition,
          ...detailText,
        ]
          .join(' ')
          .toLocaleLowerCase()
          .includes(normalizedQuery)
      })
    : concepts

  return (
    <main className="concept-index">
      <header className="page-header page-header--list">
        <p className="page-header__eyebrow">Concept Data · List View</p>
        <h1>阿伦特概念索引</h1>
        <p className="page-header__summary">
          {world?.definition}
        </p>
        <dl className="page-header__stats">
          <div><dt>节点</dt><dd>{concepts.length}</dd></div>
          <div><dt>总体场域</dt><dd>{concepts.filter((item) => item.kind === 'meta-foundation').length}</dd></div>
          <div><dt>基础概念</dt><dd>{concepts.filter((item) => item.kind === 'foundation').length}</dd></div>
          <div><dt>正式概念</dt><dd>{concepts.filter((item) => item.kind === 'concept').length}</dd></div>
          <div><dt>结构节点</dt><dd>{concepts.filter((item) => item.kind === 'structural').length}</dd></div>
        </dl>
      </header>

      <div className="concept-search">
        <label htmlFor="concept-search">
          <span>SEARCH CONCEPTS</span>
          <small>搜索中英文概念、定义与关键词</small>
        </label>
        <div>
          <input
            autoComplete="off"
            id="concept-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="例如：世界、平等、Action…"
            type="search"
            value={query}
          />
          {query && (
            <button
              aria-label="清除概念搜索"
              onClick={() => setQuery('')}
              type="button"
            >
              ×
            </button>
          )}
        </div>
        <p aria-live="polite">
          {normalizedQuery
            ? `找到 ${filteredConcepts.length} 个概念`
            : `共 ${concepts.length} 个概念`}
        </p>
      </div>

      {groups.map((group) => {
        const groupConcepts = filteredConcepts.filter(
          (concept) => concept.kind === group.kind,
        )
        if (normalizedQuery && groupConcepts.length === 0) return null
        const description =
          group.kind === 'meta-foundation'
            ? groupConcepts[0]?.definition
            : group.description
        return (
          <section className="concept-group" key={group.kind}>
            <div className="concept-group__heading">
              <div><p>{group.kind}</p><h2>{group.title}</h2></div>
              <p>{description}</p>
            </div>
            <div className="concept-grid">
              {groupConcepts.map((concept) => (
                <ConceptCard concept={concept} key={concept.id} onSelect={onSelect} />
              ))}
            </div>
          </section>
        )
      })}
    </main>
  )
}
