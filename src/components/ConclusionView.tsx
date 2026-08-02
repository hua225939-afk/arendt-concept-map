import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Globe2 } from 'lucide-react'
import { conceptIconMap } from '../data/conceptIcons.ts'

type ConclusionViewProps = {
  onSelect: (conceptId: string) => void
}

type ConclusionNode = {
  id: string
  labelEn: string
  labelZh: string
  x: number
  y: number
  tone: 'making' | 'action' | 'memory' | 'world' | 'danger'
}

type ConclusionEdge = {
  from: string
  to: string
  tone: 'making' | 'action' | 'memory' | 'danger'
}

const nodes: ConclusionNode[] = [
  { id: 'fabrication', labelEn: 'Fabrication', labelZh: '制作', x: 10, y: 22, tone: 'making' },
  { id: 'homo-faber', labelEn: 'Homo Faber', labelZh: '制作者', x: 26, y: 12, tone: 'making' },
  { id: 'work', labelEn: 'Work', labelZh: '工作', x: 29, y: 39, tone: 'making' },
  { id: 'world', labelEn: 'World', labelZh: '共同世界', x: 50, y: 46, tone: 'world' },
  { id: 'equality', labelEn: 'Equality', labelZh: '平等', x: 65, y: 12, tone: 'action' },
  { id: 'freedom', labelEn: 'Freedom', labelZh: '自由', x: 80, y: 12, tone: 'action' },
  { id: 'human-rights', labelEn: 'Human Rights', labelZh: '人权', x: 89, y: 30, tone: 'action' },
  { id: 'action', labelEn: 'Action', labelZh: '行动', x: 73, y: 41, tone: 'action' },
  { id: 'history', labelEn: 'History', labelZh: '历史', x: 76, y: 69, tone: 'memory' },
  { id: 'humanity', labelEn: 'Humanity', labelZh: '人性', x: 54, y: 75, tone: 'memory' },
  { id: 'evil', labelEn: 'Evil', labelZh: '恶', x: 19, y: 76, tone: 'danger' },
]

const edges: ConclusionEdge[] = [
  { from: 'fabrication', to: 'work', tone: 'making' },
  { from: 'homo-faber', to: 'work', tone: 'making' },
  { from: 'work', to: 'world', tone: 'making' },
  { from: 'equality', to: 'action', tone: 'action' },
  { from: 'freedom', to: 'action', tone: 'action' },
  { from: 'human-rights', to: 'action', tone: 'action' },
  { from: 'world', to: 'action', tone: 'action' },
  { from: 'action', to: 'history', tone: 'memory' },
  { from: 'history', to: 'humanity', tone: 'memory' },
  { from: 'action', to: 'humanity', tone: 'memory' },
  { from: 'evil', to: 'human-rights', tone: 'danger' },
  { from: 'evil', to: 'equality', tone: 'danger' },
  { from: 'evil', to: 'freedom', tone: 'danger' },
  { from: 'evil', to: 'action', tone: 'danger' },
  { from: 'evil', to: 'humanity', tone: 'danger' },
  { from: 'evil', to: 'world', tone: 'danger' },
]

const mobileGroups = [
  {
    title: '建造世界',
    text: 'Fabrication 和 Homo Faber 通过 Work 制造并建造世界。',
    ids: ['fabrication', 'homo-faber', 'work', 'world'],
    tone: 'making',
  },
  {
    title: '进入行动',
    text: 'Equality、Freedom 和 Human Rights 让不同的人获得进入 Action 的资格和能力。',
    ids: ['equality', 'freedom', 'human-rights', 'action'],
    tone: 'action',
  },
  {
    title: '保存与实现',
    text: 'History 保存、叙述并重新判断短暂的行动；Humanity 是在这些关系中不断实现的脆弱成就。',
    ids: ['history', 'humanity'],
    tone: 'memory',
  },
  {
    title: '瓦解的路径',
    text: 'Evil 通过工具化、责任分散和不思考，最终使共同世界瓦解。',
    ids: ['evil'],
    tone: 'danger',
  },
] as const

function Bubble({
  node,
  onActivate,
  onSelect,
}: {
  node: ConclusionNode
  onActivate?: (id: string | null) => void
  onSelect: (conceptId: string) => void
}) {
  const Icon = node.id === 'world' ? Globe2 : conceptIconMap[node.id]

  return (
    <button
      className={`conclusion-bubble conclusion-bubble--${node.tone}`}
      data-node-id={node.id}
      onBlur={() => onActivate?.(null)}
      onClick={() => onSelect(node.id)}
      onFocus={() => onActivate?.(node.id)}
      onMouseEnter={() => onActivate?.(node.id)}
      onMouseLeave={() => onActivate?.(null)}
      style={{ '--bubble-x': `${node.x}%`, '--bubble-y': `${node.y}%` } as CSSProperties}
      type="button"
    >
      {Icon && <Icon aria-hidden="true" size={18} strokeWidth={1.7} />}
      <strong>{node.labelEn}</strong>
      <small>{node.labelZh}</small>
    </button>
  )
}

export function ConclusionView({ onSelect }: ConclusionViewProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [isStacked, setIsStacked] = useState(false)
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null)

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const update = () => setIsStacked(map.clientWidth < 680)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(map)
    return () => observer.disconnect()
  }, [])

  return (
    <main className="conclusion-view">
      <header className="conclusion-view__header">
        <p className="page-header__eyebrow">Epilogue · A Fragile Achievement</p>
        <h1>世界如何被建造，又如何瓦解</h1>
        <p>
          一个共同世界需要被制造、被进入、被记忆，也需要人在其中持续实现人性。
          点击任一气泡，可返回该概念的关系图与详情。
        </p>
      </header>

      <section aria-label="结语概念关系图" className={`conclusion-map ${isStacked ? 'is-stacked' : ''}`} ref={mapRef}>
        {isStacked ? (
          <ol className="conclusion-map__mobile-groups">
            {mobileGroups.map((group) => (
              <li className={`conclusion-mobile-group conclusion-mobile-group--${group.tone}`} key={group.title}>
                <p>{group.title}</p>
                <div>
                  {group.ids.map((id) => {
                    const node = nodes.find((item) => item.id === id)
                    return node ? <Bubble key={id} node={node} onSelect={onSelect} /> : null
                  })}
                </div>
                <small>{group.text}</small>
              </li>
            ))}
          </ol>
        ) : (
          <div className="conclusion-map__canvas">
            <svg aria-hidden="true" className="conclusion-map__relations" preserveAspectRatio="none" viewBox="0 0 100 100">
              <defs>
                {(['making', 'action', 'memory', 'danger'] as const).map((tone) => (
                  <marker id={`conclusion-arrow-${tone}`} key={tone} markerHeight="5" markerWidth="5" orient="auto" refX="4" refY="2.5">
                    <path className={`conclusion-arrow conclusion-arrow--${tone}`} d="M0,0 L5,2.5 L0,5 z" />
                  </marker>
                ))}
              </defs>
              {edges.map((edge) => {
                const from = nodes.find((node) => node.id === edge.from)
                const to = nodes.find((node) => node.id === edge.to)
                if (!from || !to) return null
                const isActive = activeNodeId === edge.from || activeNodeId === edge.to
                const isMuted = Boolean(activeNodeId && !isActive)
                return (
                  <line
                    className={`conclusion-edge conclusion-edge--${edge.tone} ${isActive ? 'is-active' : ''} ${isMuted ? 'is-muted' : ''}`}
                    key={`${edge.from}-${edge.to}`}
                    markerEnd={`url(#conclusion-arrow-${edge.tone})`}
                    x1={from.x}
                    x2={to.x}
                    y1={from.y}
                    y2={to.y}
                  />
                )
              })}
            </svg>

            <p className="conclusion-map__annotation conclusion-map__annotation--making">通过 Work 制造与建造</p>
            <p className="conclusion-map__annotation conclusion-map__annotation--action">获得进入 Action 的资格与能力</p>
            <p className="conclusion-map__annotation conclusion-map__annotation--memory">保存 · 叙述 · 重新判断</p>
            <p className="conclusion-map__annotation conclusion-map__annotation--danger">工具化 · 责任分散 · 不思考</p>

            {nodes.map((node) => (
              <Bubble key={node.id} node={node} onActivate={setActiveNodeId} onSelect={onSelect} />
            ))}
          </div>
        )}
      </section>

      <p className="conclusion-view__closing">
        Humanity 不是预先拥有的属性，而是在制造、权利、平等、自由、行动与记忆的关系中，不断实现的脆弱成就。
      </p>
    </main>
  )
}
