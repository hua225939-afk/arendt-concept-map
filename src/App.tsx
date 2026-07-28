import { ConceptCard } from './components/ConceptCard.tsx'
import { concepts } from './data/concepts.ts'
import type { ConceptKind } from './types/concept.ts'
import './styles/app.css'

const groups: Array<{
  kind: ConceptKind
  title: string
  description: string
}> = [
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

function App() {
  return (
    <main className="concept-index">
      <header className="page-header">
        <p className="page-header__eyebrow">Hannah Arendt · Concept Data v0.2</p>
        <h1>阿伦特概念索引</h1>
        <p className="page-header__summary">
          当前页面用于核对 13 个结构化概念节点的内容、阶段位置与出处。
          暂不制作 D3 气泡地图，也不代表最终视觉设计。
        </p>
        <dl className="page-header__stats">
          <div>
            <dt>节点</dt>
            <dd>{concepts.length}</dd>
          </div>
          <div>
            <dt>基础概念</dt>
            <dd>{concepts.filter((concept) => concept.kind === 'foundation').length}</dd>
          </div>
          <div>
            <dt>正式概念</dt>
            <dd>{concepts.filter((concept) => concept.kind === 'concept').length}</dd>
          </div>
          <div>
            <dt>结构节点</dt>
            <dd>{concepts.filter((concept) => concept.kind === 'structural').length}</dd>
          </div>
        </dl>
      </header>

      {groups.map((group) => {
        const groupConcepts = concepts.filter(
          (concept) => concept.kind === group.kind,
        )

        return (
          <section className="concept-group" key={group.kind}>
            <div className="concept-group__heading">
              <div>
                <p>{group.kind}</p>
                <h2>{group.title}</h2>
              </div>
              <p>{group.description}</p>
            </div>

            <div className="concept-grid">
              {groupConcepts.map((concept) => (
                <ConceptCard concept={concept} key={concept.id} />
              ))}
            </div>
          </section>
        )
      })}
    </main>
  )
}

export default App
