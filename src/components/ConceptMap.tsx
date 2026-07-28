import {
  drag,
  forceCollide,
  forceLink,
  forceSimulation,
  forceX,
  forceY,
  select,
  zoom,
  zoomIdentity,
  type D3DragEvent,
  type Simulation,
  type SimulationLinkDatum,
  type ZoomBehavior,
  type ZoomTransform,
} from 'd3'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Concept } from '../types/concept.ts'
import type { MapEdge, MapNode } from '../types/map.ts'
import {
  createMapNodes,
  getRelatedIds,
  mapHeight,
} from '../utils/layoutConcepts.ts'
import { ConceptNode } from './ConceptNode.tsx'
import { ConceptTooltip } from './ConceptTooltip.tsx'
import { RelationLayer } from './RelationLayer.tsx'
import { TheoryAxis } from './TheoryAxis.tsx'

type ConceptMapProps = {
  concepts: readonly Concept[]
  conceptsById: ReadonlyMap<string, Concept>
  edges: readonly MapEdge[]
  selectedConceptId: string | null
  hoveredConceptId: string | null
  onHover: (conceptId: string | null) => void
  onSelect: (conceptId: string) => void
}

export function ConceptMap({
  concepts,
  conceptsById,
  edges,
  selectedConceptId,
  hoveredConceptId,
  onHover,
  onSelect,
}: ConceptMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const simulationRef = useRef<Simulation<MapNode, undefined> | null>(null)
  const zoomBehaviorRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null)
  const [width, setWidth] = useState(1100)
  const [nodes, setNodes] = useState<MapNode[]>(() => createMapNodes(concepts, 1100))
  const [transform, setTransform] = useState<ZoomTransform>(zoomIdentity)
  const reducedMotion = useReducedMotion()
  const activeId = selectedConceptId ?? hoveredConceptId
  const relatedIds = useMemo(
    () => getRelatedIds(activeId, edges),
    [activeId, edges],
  )
  const nodesById = useMemo(
    () => new Map(nodes.map((node) => [node.conceptId, node])),
    [nodes],
  )

  useLayoutEffect(() => {
    const element = containerRef.current
    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(720, Math.round(entry.contentRect.width)))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const nextNodes = createMapNodes(concepts, width)
    const simulationLinks: Array<SimulationLinkDatum<MapNode>> = edges.map(
      (edge) => ({
        source: edge.sourceId,
        target: edge.targetId,
      }),
    )
    for (const node of nextNodes) {
      if (conceptsById.get(node.conceptId)?.kind === 'foundation') {
        node.fx = node.targetX
        node.fy = node.targetY
      }
    }

    const simulation = forceSimulation(nextNodes)
      .force('x', forceX<MapNode>((node) => node.targetX).strength(0.78))
      .force('y', forceY<MapNode>((node) => node.targetY).strength(0.32))
      .force(
        'link',
        forceLink<MapNode, SimulationLinkDatum<MapNode>>(simulationLinks)
          .id((node) => node.conceptId)
          .distance(165)
          .strength(0.035),
      )
      .force(
        'collide',
        forceCollide<MapNode>((node) => node.radius + 10)
          .strength(1)
          .iterations(2),
      )
      .alpha(0.9)
      .alphaDecay(0.06)
    simulationRef.current = simulation

    let frameId = 0
    if (reducedMotion) {
      simulation.stop()
      for (let index = 0; index < 180; index += 1) simulation.tick()
      frameId = window.requestAnimationFrame(() => setNodes([...nextNodes]))
    } else {
      simulation.on('tick', () => setNodes([...nextNodes]))
    }

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId)
      simulation.stop()
    }
  }, [concepts, conceptsById, edges, reducedMotion, width])

  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const behavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.72, 2.4])
      .filter((event) => {
        if (event.type === 'wheel') return true
        const target = event.target as Element
        return !target.closest('[data-node-id]')
      })
      .on('zoom', (event) => setTransform(event.transform))

    zoomBehaviorRef.current = behavior
    select(svg).call(behavior)
    return () => {
      select(svg).on('.zoom', null)
    }
  }, [])

  useLayoutEffect(() => {
    const svg = svgRef.current
    const simulation = simulationRef.current
    if (!svg || !simulation || nodes.length === 0) return
    if (window.matchMedia('(pointer: coarse)').matches) return

    const nodeMap = new Map(simulation.nodes().map((node) => [node.conceptId, node]))
    const selection = select(svg)
      .selectAll<SVGGElement, MapNode>('[data-node-id]')
      .datum(function bindNode() {
        return nodeMap.get(this.dataset.nodeId ?? '')!
      })

    const behavior = drag<SVGGElement, MapNode>()
      .on('start', (event: D3DragEvent<SVGGElement, MapNode, MapNode>, node) => {
        if (!event.active) simulation.alphaTarget(0.18).restart()
        node.fx = node.x
        node.fy = node.y
      })
      .on('drag', (event: D3DragEvent<SVGGElement, MapNode, MapNode>, node) => {
        const horizontalRange = Math.min(105, width * 0.09)
        node.fx = Math.max(
          node.radius,
          Math.min(width - node.radius, Math.max(
            node.targetX - horizontalRange,
            Math.min(node.targetX + horizontalRange, event.x),
          )),
        )
        node.fy = Math.max(220, Math.min(mapHeight - node.radius - 18, event.y))
      })
      .on('end', (event: D3DragEvent<SVGGElement, MapNode, MapNode>, node) => {
        if (!event.active) simulation.alphaTarget(0)
        if (conceptsById.get(node.conceptId)?.kind === 'foundation') {
          node.fx = node.targetX
          node.fy = node.targetY
        } else {
          node.fx = null
          node.fy = null
        }
      })

    selection.call(behavior)
    return () => {
      selection.on('.drag', null)
    }
  }, [conceptsById, nodes.length, width])

  function zoomBy(factor: number) {
    const svg = svgRef.current
    const behavior = zoomBehaviorRef.current
    if (svg && behavior) {
      select(svg)
        .transition()
        .duration(reducedMotion ? 0 : 180)
        .call(behavior.scaleBy, factor)
    }
  }

  function resetZoom() {
    const svg = svgRef.current
    const behavior = zoomBehaviorRef.current
    if (svg && behavior) {
      select(svg)
        .transition()
        .duration(reducedMotion ? 0 : 220)
        .call(behavior.transform, zoomIdentity)
    }
  }

  function navigateNode(fromId: string, key: string) {
    const current = nodesById.get(fromId)
    if (!current) return

    const candidates = nodes.filter((node) => {
      if (node.conceptId === fromId) return false
      if (key === 'ArrowRight') return node.x > current.x + 6
      if (key === 'ArrowLeft') return node.x < current.x - 6
      if (key === 'ArrowDown') return node.y > current.y + 6
      return node.y < current.y - 6
    })
    const horizontal = key === 'ArrowRight' || key === 'ArrowLeft'
    candidates.sort((a, b) => {
      const score = (node: MapNode) =>
        horizontal
          ? Math.abs(node.x - current.x) + Math.abs(node.y - current.y) * 1.4
          : Math.abs(node.y - current.y) + Math.abs(node.x - current.x) * 1.4
      return score(a) - score(b)
    })

    const next = candidates[0]
    if (next) {
      svgRef.current
        ?.querySelector<SVGGElement>(`[data-node-id="${next.conceptId}"]`)
        ?.focus()
    }
  }

  return (
    <div className="concept-map" ref={containerRef}>
      <div className="map-toolbar" aria-label="地图缩放控制">
        <button aria-label="放大地图" onClick={() => zoomBy(1.25)} type="button">＋</button>
        <button aria-label="缩小地图" onClick={() => zoomBy(0.8)} type="button">−</button>
        <button onClick={resetZoom} type="button">重置</button>
      </div>
      <p className="map-instruction">
        拖动空白处平移，滚轮或按钮缩放；方向键在节点间移动。
      </p>
      <svg
        aria-label="Labor、Work、Action 理论轴与十三个阿伦特概念构成的交互地图"
        className="concept-map__svg"
        ref={svgRef}
        role="group"
        viewBox={`0 0 ${width} ${mapHeight}`}
      >
        <g transform={transform.toString()}>
          <TheoryAxis width={width} />
          <RelationLayer
            activeId={activeId}
            conceptsById={conceptsById}
            edges={edges}
            nodesById={nodesById}
          />
          <g className="node-layer">
            {nodes.map((node) => {
              const concept = conceptsById.get(node.conceptId)
              if (!concept) return null
              const isActive = activeId === concept.id
              const isDimmed = activeId
                ? !isActive && !relatedIds.has(concept.id)
                : false

              return (
                <ConceptNode
                  concept={concept}
                  isDimmed={isDimmed}
                  isHovered={hoveredConceptId === concept.id}
                  isRelated={relatedIds.has(concept.id)}
                  isSelected={selectedConceptId === concept.id}
                  key={concept.id}
                  node={node}
                  onHover={onHover}
                  onNavigate={navigateNode}
                  onSelect={onSelect}
                />
              )
            })}
          </g>
          {hoveredConceptId && nodesById.has(hoveredConceptId) && (
            <ConceptTooltip
              concept={conceptsById.get(hoveredConceptId)!}
              mapWidth={width}
              node={nodesById.get(hoveredConceptId)!}
            />
          )}
        </g>
      </svg>
      <div className="map-legend" aria-label="节点类型与权重颜色图例">
        <span><i className="legend-dot legend-dot--foundation" />理论地基</span>
        <span><i className="legend-dot legend-dot--concept" />重点概念</span>
        <span><i className="legend-dot legend-dot--structural" />结构节点</span>
        <span className="map-legend__weights">外环：<b>Labor</b><b>Work</b><b>Action</b></span>
      </div>
    </div>
  )
}
