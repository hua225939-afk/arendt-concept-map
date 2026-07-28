import type { Concept, ConceptKind } from '../types/concept.ts'
import { ConceptCard } from './ConceptCard.tsx'

const groups: Array<{
  kind: ConceptKind
  title: string
  description: string
}> = [
  {
    kind: 'meta-foundation',
    title: '元地基场域',
    description: 'World 横跨三种活动维度，是共同生活展开的总体场域，而非第四个阶段。',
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
  return (
    <main className="concept-index">
      <header className="page-header page-header--list">
        <p className="page-header__eyebrow">Concept Data · List View</p>
        <h1>阿伦特概念索引</h1>
        <p className="page-header__summary">
          完整索引可用于核对十四个概念的内容、理论位置与出处；World
          作为总体场域置于三种地基活动之前。
        </p>
        <dl className="page-header__stats">
          <div><dt>节点</dt><dd>{concepts.length}</dd></div>
          <div><dt>总体场域</dt><dd>{concepts.filter((item) => item.kind === 'meta-foundation').length}</dd></div>
          <div><dt>基础概念</dt><dd>{concepts.filter((item) => item.kind === 'foundation').length}</dd></div>
          <div><dt>正式概念</dt><dd>{concepts.filter((item) => item.kind === 'concept').length}</dd></div>
          <div><dt>结构节点</dt><dd>{concepts.filter((item) => item.kind === 'structural').length}</dd></div>
        </dl>
      </header>

      {groups.map((group) => {
        const groupConcepts = concepts.filter((concept) => concept.kind === group.kind)
        return (
          <section className="concept-group" key={group.kind}>
            <div className="concept-group__heading">
              <div><p>{group.kind}</p><h2>{group.title}</h2></div>
              <p>{group.description}</p>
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
