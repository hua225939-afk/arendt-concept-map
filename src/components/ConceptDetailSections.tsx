import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { createPortal } from 'react-dom'
import type {
  ArgumentMapLayout,
  ArgumentNodeLevel,
  ArgumentNodeRole,
  ConceptCaseImage,
  ConceptDetailV2,
  DetailTone,
  MindMapEdge,
  MindMapNode,
  RichText,
  Stage,
} from '../types/concept.ts'

const stageLabels: Record<Stage, string> = {
  labor: 'Labor',
  work: 'Work',
  action: 'Action',
}

function RichParagraph({
  content,
  className,
}: {
  content: RichText
  className?: string
}) {
  return (
    <p className={className}>
      {content.map((segment, index) =>
        segment.tone ? (
          <mark
            className={`detail-highlight detail-highlight--${segment.tone}`}
            key={`${segment.text}-${index}`}
          >
            {segment.text}
          </mark>
        ) : (
          segment.text
        ),
      )}
    </p>
  )
}

function SectionHeading({
  index,
  en,
  zh,
}: {
  index: string
  en: string
  zh: string
}) {
  return (
    <header className="detail-section-heading">
      <span>{index}</span>
      <h3>
        {en}
        <small>{zh}</small>
      </h3>
    </header>
  )
}

function toneClass(tone?: DetailTone): string {
  return tone ? ` argument-map__node--${tone}` : ''
}

const nodeRoleLabels: Record<ArgumentNodeRole, string> = {
  core: '核心命题',
  arendt: '阿伦特原始概念',
  author: '本书作者的延伸',
  'other-theory': '其他理论的补充',
  mechanism: '设计／现实机制',
  'my-reasoning': '我的推导',
  tension: '理论张力／反例',
  conclusion: '阶段性结论',
  'open-question': '仍待回答的问题',
}

const levelOrder: ArgumentNodeLevel[] = [
  'core',
  'primary',
  'secondary',
  'outcome',
]

type DisplayPosition = {
  x: number
  y: number
  width: number
  height: number
  row: number
}

type ArgumentMapSize = 'wide' | 'medium' | 'narrow'
type EdgeGeometry = {
  endX: number
  endY: number
  labelX: number
  labelY: number
  path: string
  startX: number
  startY: number
}

function argumentNodePositions(
  nodes: MindMapNode[],
  width: number,
  viewportHeight: number,
) {
  const size: ArgumentMapSize = width >= 900
    ? 'wide'
    : width >= 560
      ? 'medium'
      : 'narrow'
  const columnCount = width >= 1280
    ? 4
    : size === 'wide'
      ? 3
      : size === 'medium'
        ? 2
        : 1
  const columnGap = size === 'wide' ? 92 : size === 'medium' ? 76 : 0
  const minimumRowGap = size === 'narrow' ? 88 : 104
  const padding = size === 'narrow' ? 18 : 36
  const positions = new Map<string, DisplayPosition>()
  const rows: MindMapNode[][] = []

  levelOrder.forEach((level) => {
    const group = nodes
      .filter((node) => (node.level ?? 'secondary') === level)
      .sort(
        (a, b) =>
          (a.position?.row ?? 0) - (b.position?.row ?? 0) ||
          (a.position?.column ?? 0) - (b.position?.column ?? 0),
      )

    if (level === 'core') {
      group.forEach((node) => rows.push([node]))
      return
    }
    for (let index = 0; index < group.length; index += columnCount) {
      rows.push(group.slice(index, index + columnCount))
    }
  })

  const getNodeHeight = (node: MindMapNode) =>
    (node.level ?? 'secondary') === 'core' ? 148 : 132
  const rowHeights = rows.map((row) =>
    Math.max(...row.map(getNodeHeight)),
  )
  const naturalHeight =
    padding * 2 +
    rowHeights.reduce((sum, rowHeight) => sum + rowHeight, 0) +
    Math.max(0, rows.length - 1) * minimumRowGap
  const extraHeight = Math.max(
    0,
    viewportHeight - defaultMapHeight(nodes.length),
  )
  const height = naturalHeight + extraHeight
  const rowGap = minimumRowGap +
    (rows.length > 1 ? extraHeight / (rows.length - 1) : 0)
  let rowY = padding

  rows.forEach((rowNodes, row) => {
    const availableWidth = width - padding * 2
    const regularWidth = size === 'narrow'
      ? Math.min(260, availableWidth)
      : Math.min(
          260,
          (availableWidth - columnGap * (rowNodes.length - 1)) /
            rowNodes.length,
        )
    const nodeWidths = rowNodes.map((node) =>
      (node.level ?? 'secondary') === 'core'
        ? Math.min(320, availableWidth)
        : Math.max(180, regularWidth),
    )
    const totalWidth = nodeWidths.reduce((sum, nodeWidth) => sum + nodeWidth, 0) +
      columnGap * Math.max(0, rowNodes.length - 1)
    let nodeX = Math.max(padding, (width - totalWidth) / 2)

    rowNodes.forEach((node, column) => {
      const nodeWidth = nodeWidths[column]
      const nodeHeight = getNodeHeight(node)
      positions.set(node.id, {
        x: nodeX,
        y: rowY + (rowHeights[row] - nodeHeight) / 2,
        width: nodeWidth,
        height: nodeHeight,
        row,
      })
      nodeX += nodeWidth + columnGap
    })
    rowY += rowHeights[row] + rowGap
  })

  return {
    positions,
    height,
    size,
  }
}

function argumentEdgeGeometry(
  edge: MindMapEdge,
  positions: Map<string, DisplayPosition>,
  width: number,
  edgeIndex: number,
  edges: MindMapEdge[],
): EdgeGeometry | null {
  const source = positions.get(edge.from)
  const target = positions.get(edge.to)
  if (!source || !target) return null

  const sourceCenterX = source.x + source.width / 2
  const targetCenterX = target.x + target.width / 2
  const outgoing = edges.filter((candidate) => candidate.from === edge.from)
  const incoming = edges.filter((candidate) => candidate.to === edge.to)
  const outgoingIndex = outgoing.indexOf(edge)
  const incomingIndex = incoming.indexOf(edge)
  const sourceSpread = Math.min(28, source.width / (outgoing.length + 2))
  const targetSpread = Math.min(28, target.width / (incoming.length + 2))
  const fannedSourceX = sourceCenterX +
    (outgoingIndex - (outgoing.length - 1) / 2) * sourceSpread
  const fannedTargetX = targetCenterX +
    (incomingIndex - (incoming.length - 1) / 2) * targetSpread
  const clampLabelX = (value: number) => Math.max(72, Math.min(value, width - 72))
  if (target.row === source.row + 1) {
    const startY = source.y + source.height
    const endY = target.y
    const middleY = (startY + endY) / 2
    return {
      startX: fannedSourceX,
      startY,
      endX: fannedTargetX,
      endY,
      path: `M${fannedSourceX} ${startY}V${middleY}H${fannedTargetX}V${endY}`,
      labelX: clampLabelX(
        (fannedSourceX + fannedTargetX) / 2 +
          ((edgeIndex % 3) - 1) * 68,
      ),
      labelY: middleY,
    }
  }

  const direction = (sourceCenterX + targetCenterX) / 2 <= width / 2 ? -1 : 1
  const startX = source.x + (direction > 0 ? source.width : 0)
  const endX = target.x + (direction > 0 ? target.width : 0)
  const sideSpread = 12
  const startY = source.y + source.height / 2 +
    (outgoingIndex - (outgoing.length - 1) / 2) * sideSpread
  const endY = target.y + target.height / 2 +
    (incomingIndex - (incoming.length - 1) / 2) * sideSpread
  const routeX = direction > 0
    ? width - 22 - (edgeIndex % 4) * 14
    : 22 + (edgeIndex % 4) * 14
  const channelRow = target.row > source.row ? target.row : source.row
  const channelTop = target.row > source.row ? target.y : source.y
  const previousRowBottom = Math.max(
    0,
    ...[...positions.values()]
      .filter((position) => position.row === channelRow - 1)
      .map((position) => position.y + position.height),
  )
  return {
    startX,
    startY,
    endX,
    endY,
    path: `M${startX} ${startY}H${routeX}V${endY}H${endX}`,
    labelX: clampLabelX(targetCenterX + ((edgeIndex % 3) - 1) * 74),
    labelY: (previousRowBottom + channelTop) / 2,
  }
}

function defaultMapHeight(nodeCount: number): number {
  return nodeCount >= 9 ? 680 : 600
}

function clampHeight(height: number): number {
  const maximum = Math.max(420, Math.min(1000, window.innerHeight * 0.9))
  return Math.max(420, Math.min(height, maximum))
}

function MindMap({
  nodes,
  edges,
  label,
  layout,
}: {
  nodes: MindMapNode[]
  edges: MindMapEdge[]
  label: string
  layout?: ArgumentMapLayout
}) {
  const markerId = useId().replace(/:/g, '')
  const figureRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const expandButtonRef = useRef<HTMLButtonElement>(null)
  const animationFrameRef = useRef(0)
  const pendingHeightRef = useRef<number | null>(null)
  const dragStartRef = useRef({ y: 0, height: 0 })
  const collapsedScrollTopRef = useRef(0)
  const [width, setWidth] = useState(700)
  const [height, setHeight] = useState(() => defaultMapHeight(nodes.length))
  const [isResizing, setIsResizing] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [placeholderHeight, setPlaceholderHeight] = useState(0)
  const [expandedHeight, setExpandedHeight] = useState(() =>
    Math.max(420, window.innerHeight - 112),
  )
  const viewportHeight = isExpanded ? expandedHeight : height
  const { positions, height: canvasHeight, size } = useMemo(
    () => argumentNodePositions(nodes, width, viewportHeight),
    [nodes, viewportHeight, width],
  )
  const edgeGeometries = useMemo(
    () => edges.map((edge, index) =>
      argumentEdgeGeometry(edge, positions, width, index, edges),
    ),
    [edges, positions, width],
  )

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    let frameId = window.requestAnimationFrame(() => {
      const bounds = viewport.getBoundingClientRect()
      if (bounds.width > 1 && bounds.height > 1) {
        setWidth(Math.round(bounds.width))
      }
      viewport.scrollTop = collapsedScrollTopRef.current
    })
    const observer = new ResizeObserver(([entry]) => {
      const nextWidth = Math.round(entry.contentRect.width)
      const nextHeight = Math.round(entry.contentRect.height)
      if (nextWidth <= 1 || nextHeight <= 1) return
      window.cancelAnimationFrame(frameId)
      frameId = window.requestAnimationFrame(() => setWidth(nextWidth))
    })
    observer.observe(viewport)
    return () => {
      window.cancelAnimationFrame(frameId)
      observer.disconnect()
    }
  }, [isExpanded])

  useEffect(() => {
    if (!isExpanded) return
    document.body.classList.add('has-expanded-argument-map')

    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopImmediatePropagation()
      setIsExpanded(false)
      window.requestAnimationFrame(() => expandButtonRef.current?.focus())
    }

    function handleResize() {
      setExpandedHeight(Math.max(420, window.innerHeight - 112))
    }

    window.addEventListener('keydown', handleEscape, true)
    window.addEventListener('resize', handleResize)
    return () => {
      document.body.classList.remove('has-expanded-argument-map')
      window.removeEventListener('keydown', handleEscape, true)
      window.removeEventListener('resize', handleResize)
    }
  }, [isExpanded])

  useEffect(() => () => {
    if (animationFrameRef.current) {
      window.cancelAnimationFrame(animationFrameRef.current)
    }
    document.body.classList.remove('is-resizing-mind-map')
  }, [])

  function scheduleHeight(nextHeight: number) {
    pendingHeightRef.current = clampHeight(nextHeight)
    if (animationFrameRef.current) return
    animationFrameRef.current = window.requestAnimationFrame(() => {
      animationFrameRef.current = 0
      if (pendingHeightRef.current === null) return
      setHeight(pendingHeightRef.current)
      pendingHeightRef.current = null
    })
  }

  function handleResizeStart(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    dragStartRef.current = { y: event.clientY, height }
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsResizing(true)
    document.body.classList.add('is-resizing-mind-map')
  }

  function handleResizeMove(event: PointerEvent<HTMLDivElement>) {
    if (!isResizing) return
    scheduleHeight(
      dragStartRef.current.height + event.clientY - dragStartRef.current.y,
    )
  }

  function handleResizeEnd(event: PointerEvent<HTMLDivElement>) {
    if (!isResizing) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    setIsResizing(false)
    document.body.classList.remove('is-resizing-mind-map')
  }

  function handleResizeKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Home') {
      event.preventDefault()
      setHeight(defaultMapHeight(nodes.length))
      return
    }
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    scheduleHeight(height + (event.key === 'ArrowDown' ? 24 : -24))
  }

  function toggleExpanded() {
    if (!isExpanded) {
      collapsedScrollTopRef.current = viewportRef.current?.scrollTop ?? 0
      setPlaceholderHeight(figureRef.current?.getBoundingClientRect().height ?? 0)
      setExpandedHeight(Math.max(420, window.innerHeight - 112))
    }
    setIsExpanded((current) => !current)
  }

  const mapFigure = (
    <figure
      aria-label={`${label}，${layout?.topology ?? '论证'}结构`}
      className={`argument-map argument-map--${layout?.topology ?? 'layered'} argument-map--${size}${isExpanded ? ' is-expanded' : ''}${isResizing ? ' is-resizing' : ''}`}
      ref={figureRef}
    >
      <div className="argument-map__toolbar">
        <button
          aria-expanded={isExpanded}
          onClick={toggleExpanded}
          ref={expandButtonRef}
          type="button"
        >
          {isExpanded ? '收起' : '展开查看'}
        </button>
        <button onClick={() => setHeight(defaultMapHeight(nodes.length))} type="button">
          恢复默认
        </button>
      </div>
      <div
        className="argument-map__viewport"
        ref={viewportRef}
        style={{ height: viewportHeight }}
      >
        <div className="argument-map__canvas" style={{ height: canvasHeight }}>
          <svg
            aria-hidden="true"
            className="argument-map__lines"
            preserveAspectRatio="none"
            viewBox={`0 0 ${width} ${canvasHeight}`}
          >
          <defs>
            <marker
              id={markerId}
              markerHeight="10"
              markerWidth="10"
              orient="auto"
              refX="8"
              refY="5"
              viewBox="0 0 10 10"
            >
              <path d="M0 0L10 5L0 10Z" />
            </marker>
          </defs>
            {edges.map((edge, index) => {
              const geometry = edgeGeometries[index]
              if (!geometry) return null
              return (
                <path
                  className={`argument-map__line is-${edge.tone ?? 'neutral'}`}
                  data-from={edge.from}
                  data-end-x={geometry.endX}
                  data-end-y={geometry.endY}
                  data-start-x={geometry.startX}
                  data-start-y={geometry.startY}
                  data-to={edge.to}
                  d={geometry.path}
                  key={`${edge.from}-${edge.to}-${index}`}
                  markerEnd={`url(#${markerId})`}
                />
              )
            })}
          </svg>

        {edges.map((edge, index) => {
          const geometry = edgeGeometries[index]
          if (!geometry || !edge.label) return null
          return (
            <span
              aria-hidden="true"
              className={`argument-map__edge-label is-${edge.tone ?? 'neutral'}`}
              key={`${edge.from}-${edge.to}-${index}-label`}
              style={{ left: geometry.labelX, top: geometry.labelY }}
            >
              {edge.label}
            </span>
          )
        })}

        {nodes.map((node, index) => {
          const position = positions.get(node.id)
          if (!position) return null
          const role = node.role ?? 'mechanism'
          return (
            <article
              className={`argument-map__node argument-map__node--${role}${toneClass(node.tone)}${node.emphasis ? ' is-emphasis' : ''}`}
              aria-describedby={`${markerId}-explanation-${node.id}`}
              data-argument-node-id={node.id}
              key={node.id}
              style={{
                height: position.height,
                left: position.x,
                top: position.y,
                width: position.width,
              }}
            >
              <span className="argument-map__node-meta">
                {String(index + 1).padStart(2, '0')} · {nodeRoleLabels[role]}
              </span>
              <strong>{node.title}</strong>
              {node.detail && <p>{node.detail}</p>}
            </article>
          )
        })}
        </div>
      </div>

      {!isExpanded && (
        <div
          aria-label="拖动调整导图高度"
          aria-orientation="horizontal"
          aria-valuemax={Math.round(Math.max(420, Math.min(1000, window.innerHeight * 0.9)))}
          aria-valuemin={420}
          aria-valuenow={Math.round(height)}
          className="argument-map__resize-handle"
          onKeyDown={handleResizeKeyDown}
          onPointerCancel={handleResizeEnd}
          onPointerDown={handleResizeStart}
          onPointerMove={handleResizeMove}
          onPointerUp={handleResizeEnd}
          role="separator"
          tabIndex={0}
          title="拖动调整导图高度"
        >
          <span aria-hidden="true" />
        </div>
      )}

      <section
        aria-label={`${label}完整节点说明`}
        className="argument-map__explanations"
      >
        <h4>对应编号说明</h4>
        <ol>
          {nodes.map((node, index) => {
            const role = node.role ?? 'mechanism'
            return (
              <li id={`${markerId}-explanation-${node.id}`} key={node.id}>
                <span>
                  {String(index + 1).padStart(2, '0')} · {nodeRoleLabels[role]}
                </span>
                <strong>{node.title}</strong>
                {node.detail && <p>{node.detail}</p>}
              </li>
            )
          })}
        </ol>
      </section>

      <figcaption className="argument-map__mobile-relations">
        <strong>关系说明</strong>
        <ul>
          {edges.map((edge, index) => {
            const from = nodes.find((node) => node.id === edge.from)
            const to = nodes.find((node) => node.id === edge.to)
            return (
              <li key={`${edge.from}-${edge.to}-${index}-mobile`}>
                <span>{from?.title}</span>
                <b>{edge.label}</b>
                <span>{to?.title}</span>
              </li>
            )
          })}
        </ul>
      </figcaption>
    </figure>
  )

  if (!isExpanded) return mapFigure

  return (
    <>
      <div
        aria-hidden="true"
        className="argument-map__placeholder"
        style={{ height: placeholderHeight }}
      />
      {createPortal(mapFigure, document.body)}
    </>
  )
}

function CaseImage({ image }: { image: ConceptCaseImage }) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(image.src) && !failed

  return (
    <figure className="case-study__figure">
      {showImage ? (
        <img
          alt={image.alt}
          loading="lazy"
          onError={() => setFailed(true)}
          src={image.src}
        />
      ) : (
        <div
          aria-label={`${image.alt}。图片暂以文字占位呈现。`}
          className="case-study__placeholder"
          role="img"
        >
          <span aria-hidden="true">⌁</span>
          <strong>IMAGE REFERENCE</strong>
          <small>{image.alt}</small>
        </div>
      )}
      <figcaption>
        <span>{image.caption}</span>
        {image.sourcePage ? (
          <a href={image.sourcePage} rel="noreferrer" target="_blank">
            图片来源页：{image.sourceLabel}
          </a>
        ) : (
          <small>图片来源：{image.sourceLabel}</small>
        )}
      </figcaption>
    </figure>
  )
}

export function UnifiedConceptDetail({
  detail,
}: {
  detail: ConceptDetailV2
}) {
  return (
    <div className="unified-detail">
      <section className="detail-section detail-section--analysis">
        <SectionHeading en="CONCEPT ANALYSIS" index="01" zh="概念解析" />
        <div className="detail-analysis">
          {detail.conceptAnalysis.map((paragraph, index) => (
            <RichParagraph content={paragraph} key={index} />
          ))}
        </div>
      </section>

      <section className="detail-section detail-section--quote">
        <SectionHeading en="ORIGINAL STATEMENT" index="02" zh="原始论述" />
        <figure className="quote-block">
          <blockquote>{detail.originalStatement.quote}</blockquote>
          {detail.originalStatement.translation && (
            <p>{detail.originalStatement.translation}</p>
          )}
          <figcaption>{detail.originalStatement.source}</figcaption>
        </figure>
      </section>

      <section className="detail-section detail-section--position">
        <SectionHeading en="THEORETICAL POSITION" index="03" zh="主要理论位置" />
        <div className="theory-position">
          <strong>{detail.theoreticalPosition.label}</strong>
          <p>{detail.theoreticalPosition.reason}</p>
          <div aria-label="Labor、Work、Action 阶段权重" className="detail-weights">
            {(Object.keys(stageLabels) as Stage[]).map((stage) => {
              const weight = detail.theoreticalPosition.weights[stage]
              return (
                <div className={`detail-weight detail-weight--${stage}`} key={stage}>
                  <div>
                    <span>{stageLabels[stage]}</span>
                    <span>{weight.toFixed(2)}</span>
                  </div>
                  <span aria-hidden="true">
                    <i style={{ width: `${weight * 100}%` }} />
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="detail-section detail-section--logic">
        <SectionHeading en="ARGUMENT LOGIC" index="04" zh="论述逻辑" />
        <p className="mind-map__eyebrow">ARENDT / AUTHOR · 作者论述结构</p>
        <MindMap
          edges={detail.argumentLogic.edges}
          label="作者论述逻辑思维导图"
          layout={detail.argumentLogic.layout}
          nodes={detail.argumentLogic.nodes}
        />
        <div aria-label="关键词" className="detail-keywords">
          {detail.argumentLogic.keywords.map((keyword) => (
            <span className={`is-${keyword.tone}`} key={keyword.text}>
              {keyword.text}
            </span>
          ))}
        </div>
        {detail.argumentLogic.footnotes?.length ? (
          <aside aria-label="星号概念尾注" className="detail-footnotes">
            {detail.argumentLogic.footnotes.map((footnote) => (
              <p key={footnote.term}>
                <strong>{footnote.term}</strong>
                {footnote.definition}
              </p>
            ))}
          </aside>
        ) : null}
      </section>

      <section className="detail-section detail-section--reflection">
        <SectionHeading en="MY REFLECTION" index="05" zh="我的思考" />
        {!detail.personalReflection.layout && (
          <div className="reflection-question">
            <span>QUESTION</span>
            <p>{detail.personalReflection.question}</p>
          </div>
        )}
        <p className="mind-map__eyebrow">FURTHER REASONING · 个人进一步推导</p>
        <MindMap
          edges={detail.personalReflection.edges}
          label="个人思考推导图"
          layout={detail.personalReflection.layout}
          nodes={detail.personalReflection.nodes}
        />
        {!detail.personalReflection.layout && (
          <RichParagraph
            className="reflection-conclusion"
            content={detail.personalReflection.conclusion}
          />
        )}
      </section>

      <section className="detail-section detail-section--cases">
        <SectionHeading en="CASE ANALYSIS" index="06" zh="案例分析" />
        <div className="case-study-list">
          {detail.caseAnalysis.map((caseStudy, index) => (
            <article className="case-study" key={caseStudy.title}>
              <header>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h4>{caseStudy.title}</h4>
              </header>
              <dl>
                <div>
                  <dt>案例是什么</dt>
                  <dd>{caseStudy.summary}</dd>
                </div>
                <div>
                  <dt>概念如何发生</dt>
                  <dd>{caseStudy.correspondence}</dd>
                </div>
                <div>
                  <dt>仍需警惕什么</dt>
                  <dd>{caseStudy.issue}</dd>
                </div>
              </dl>
              <CaseImage image={caseStudy.image} />
            </article>
          ))}
        </div>
        <details className="detail-sources">
          <summary>出处信息</summary>
          <ol>
            {detail.sources.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ol>
        </details>
      </section>
    </div>
  )
}
