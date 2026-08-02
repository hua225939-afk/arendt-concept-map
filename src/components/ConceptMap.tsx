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
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { TransitionAnchorCallbacks } from './transition/PageTransitionController.tsx'
import {
  isNodeConcept,
  type Concept,
} from '../types/concept.ts'
import type { MapEdge, MapNode } from '../types/map.ts'
import {
  createFocusMapNodes,
  createMapNodes,
  createWorldFocusMapNodes,
  type FocusLayoutDensity,
  focusGraphHeight,
  getRelatedIds,
  mapHeight,
  worldFocusGraphHeight,
} from '../utils/layoutConcepts.ts'
import { ConceptNode, type MapRevealState } from './ConceptNode.tsx'
import { ConceptTooltip } from './ConceptTooltip.tsx'
import { RelationLayer } from './RelationLayer.tsx'
import { PositionTrajectoryLayer } from './PositionTrajectoryLayer.tsx'
import { FocusPositionTrack } from './FocusPositionTrack.tsx'
import { TheoryAxis } from './TheoryAxis.tsx'
import { getWorldFieldGeometry } from '../utils/worldFieldGeometry.ts'
import { WorldField } from './WorldField.tsx'
import { WorldFocusRelationLayer } from './WorldFocusRelationLayer.tsx'
import { mapLegendDefinitions } from '../data/mapLegendDefinitions.ts'

type ConceptMapProps = {
  concepts: readonly Concept[]
  conceptsById: ReadonlyMap<string, Concept>
  edges: readonly MapEdge[]
  selectedConceptId: string | null
  hoveredConceptId: string | null
  hoveredRelationId: string | null
  onHover: (conceptId: string | null) => void
  onHoverRelation: (relationId: string | null) => void
  onSelect: (conceptId: string) => void
  showAllTrajectories: boolean
  onToggleTrajectories: () => void
  onExitFocus: () => void
  revealState?: MapRevealState
  transitionAnchorRefs?: TransitionAnchorCallbacks<Element>
}

export function ConceptMap({
  concepts,
  conceptsById,
  edges,
  selectedConceptId,
  hoveredConceptId,
  hoveredRelationId,
  onHover,
  onHoverRelation,
  onSelect,
  showAllTrajectories,
  onToggleTrajectories,
  onExitFocus,
  revealState = 'visible',
  transitionAnchorRefs,
}: ConceptMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const simulationRef = useRef<Simulation<MapNode, undefined> | null>(null)
  const zoomBehaviorRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null)
  const [width, setWidth] = useState(1100)
  const [nodes, setNodes] = useState<MapNode[]>(() => createMapNodes(concepts, 1100))
  const [transform, setTransform] = useState<ZoomTransform>(zoomIdentity)
  const [isPositionTrackOpen, setIsPositionTrackOpen] = useState(true)
  const [openLegendDefinitionId, setOpenLegendDefinitionId] = useState<string | null>(null)
  const previousSelectedConceptIdRef = useRef<string | null>(null)
  const reducedMotion = useReducedMotion()
  const isFocusMode = selectedConceptId !== null
  const isWorldFocus = selectedConceptId === 'world'
  const focusDensity: FocusLayoutDensity = width >= 720
    ? 'normal'
    : width >= 420
      ? 'compact'
      : 'minimal'
  const activeId = selectedConceptId ?? hoveredConceptId
  const nodeConcepts = useMemo(
    () => concepts.filter(isNodeConcept),
    [concepts],
  )
  const relatedIds = useMemo(
    () => {
      if (hoveredConceptId === 'world' && !selectedConceptId) {
        return new Set([
          'labor',
          'work',
          'action',
          'fabrication',
          'common-world',
        ])
      }
      return getRelatedIds(activeId, edges, activeId === 'world' ? 1 : 'all')
    },
    [activeId, edges, hoveredConceptId, selectedConceptId],
  )
  const visibleConcepts = useMemo(
    () => {
      if (isWorldFocus) {
        if (focusDensity === 'minimal') return []
        const compactIds = new Set(['labor', 'work', 'action'])
        return nodeConcepts.filter((concept) =>
          focusDensity === 'compact'
            ? compactIds.has(concept.id)
            : concept.kind === 'foundation' || relatedIds.has(concept.id),
        )
      }
      if (!isFocusMode) return nodeConcepts

      const selected = concepts.find(
        (concept) => concept.id === selectedConceptId && isNodeConcept(concept),
      )
      if (!selected || !isNodeConcept(selected)) return []
      if (focusDensity === 'minimal') return [selected]

      const related = concepts.filter(
        (concept): concept is typeof selected =>
          isNodeConcept(concept) && relatedIds.has(concept.id),
      )
      if (focusDensity === 'compact') {
        const kindPriority = { foundation: 0, structural: 1, concept: 2 }
        related.sort((first, second) => {
          const firstEdge = edges.find((edge) =>
            (edge.sourceId === selectedConceptId && edge.targetId === first.id) ||
            (edge.targetId === selectedConceptId && edge.sourceId === first.id),
          )
          const secondEdge = edges.find((edge) =>
            (edge.sourceId === selectedConceptId && edge.targetId === second.id) ||
            (edge.targetId === selectedConceptId && edge.sourceId === second.id),
          )
          return (firstEdge?.tier ?? 1) - (secondEdge?.tier ?? 1) ||
            kindPriority[first.kind] - kindPriority[second.kind] ||
            first.index - second.index
        })
        return [selected, ...related.slice(0, 3)]
      }
      return [selected, ...related]
    },
    [
      concepts,
      edges,
      focusDensity,
      isFocusMode,
      isWorldFocus,
      nodeConcepts,
      relatedIds,
      selectedConceptId,
    ],
  )
  const visibleConceptIds = useMemo(
    () => new Set(visibleConcepts.map((concept) => concept.id)),
    [visibleConcepts],
  )
  const visibleEdges = useMemo(
    () => isWorldFocus
      ? edges.filter(
          (edge) =>
            (edge.sourceId === 'world' || edge.targetId === 'world') &&
            (edge.tier ?? 1) === 1 &&
            visibleConceptIds.has(
              edge.sourceId === 'world' ? edge.targetId : edge.sourceId,
            ),
        )
      : isFocusMode
      ? edges.filter(
          (edge) =>
            (edge.sourceId === selectedConceptId && visibleConceptIds.has(edge.targetId)) ||
            (edge.targetId === selectedConceptId && visibleConceptIds.has(edge.sourceId)),
        )
      : activeId && activeId !== 'world'
        ? edges.filter(
            (edge) =>
              (edge.sourceId !== 'world' &&
                edge.targetId !== 'world') ||
              edge.sourceId === activeId ||
              edge.targetId === activeId,
          )
        : edges.filter(
            (edge) => edge.sourceId !== 'world' && edge.targetId !== 'world',
          ),
    [activeId, edges, isFocusMode, isWorldFocus, selectedConceptId, visibleConceptIds],
  )
  const worldFieldGeometry = useMemo(
    () =>
      getWorldFieldGeometry(
        width,
        isWorldFocus ? worldFocusGraphHeight : mapHeight,
        isWorldFocus,
      ),
    [isWorldFocus, width],
  )
  const nodesById = useMemo(() => {
    const map = new Map(
      nodes
        .filter((node) => visibleConceptIds.has(node.conceptId))
        .map((node) => [node.conceptId, node]),
    )
    map.set('world', {
      conceptId: 'world',
      targetX: worldFieldGeometry.labelX + 76,
      targetY: worldFieldGeometry.labelY - 8,
      radius: 1,
      halfWidth: 1,
      halfHeight: 1,
      collisionRadius: 1,
      x: worldFieldGeometry.labelX + 76,
      y: worldFieldGeometry.labelY - 8,
    })
    return map
  }, [nodes, visibleConceptIds, worldFieldGeometry])
  const hoveredNodeConcept = hoveredConceptId
    ? conceptsById.get(hoveredConceptId)
    : null
  const selectedNodeConcept = selectedConceptId
    ? conceptsById.get(selectedConceptId)
    : null

  useEffect(() => {
    const previousId = previousSelectedConceptIdRef.current
    const entersNodeFocus = Boolean(
      selectedConceptId &&
      selectedNodeConcept &&
      isNodeConcept(selectedNodeConcept) &&
      (previousId === null || previousId === 'world'),
    )
    if (entersNodeFocus) setIsPositionTrackOpen(true)
    previousSelectedConceptIdRef.current = selectedConceptId
  }, [selectedConceptId, selectedNodeConcept])

  useLayoutEffect(() => {
    const element = containerRef.current
    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(220, Math.round(entry.contentRect.width)))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [isFocusMode])

  useLayoutEffect(() => {
    const nextNodes = isWorldFocus
      ? createWorldFocusMapNodes(
          visibleConcepts,
          width,
          worldFocusGraphHeight,
          focusDensity,
        )
      : isFocusMode && selectedConceptId
      ? createFocusMapNodes(visibleConcepts, width, selectedConceptId, focusDensity)
      : createMapNodes(visibleConcepts, width)
    if (isFocusMode) {
      simulationRef.current?.stop()
      simulationRef.current = null
      const frameId = window.requestAnimationFrame(() => setNodes(nextNodes))
      return () => window.cancelAnimationFrame(frameId)
    }

    const nextNodeIds = new Set(nextNodes.map((node) => node.conceptId))
    const simulationLinks: Array<SimulationLinkDatum<MapNode>> = visibleEdges
      .filter(
        (edge) =>
          nextNodeIds.has(edge.sourceId) && nextNodeIds.has(edge.targetId),
      )
      .map((edge) => ({
        source: edge.sourceId,
        target: edge.targetId,
      }))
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
        forceCollide<MapNode>((node) => node.collisionRadius)
          .strength(0.9)
          .iterations(1),
      )
      .alpha(0.9)
      .alphaDecay(0.06)
      .velocityDecay(0.58)
    simulationRef.current = simulation

    let frameId = 0
    const renderSimulationFrame = () => {
      if (frameId) return
      frameId = window.requestAnimationFrame(() => {
        frameId = 0
        setNodes([...nextNodes])
      })
    }
    if (reducedMotion) {
      simulation.stop()
      for (let index = 0; index < 180; index += 1) simulation.tick()
      renderSimulationFrame()
    } else {
      simulation.on('tick', renderSimulationFrame)
    }

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId)
      simulation.stop()
    }
  }, [
    conceptsById,
    isFocusMode,
    reducedMotion,
    selectedConceptId,
    nodeConcepts,
    visibleConcepts,
    visibleConceptIds,
    visibleEdges,
    width,
    isWorldFocus,
    focusDensity,
  ])

  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const behavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.72, 2.4])
      .filter((event) => {
        if (isFocusMode) return false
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
  }, [isFocusMode])

  useLayoutEffect(() => {
    const svg = svgRef.current
    const simulation = simulationRef.current
    if (!svg || !simulation || nodes.length === 0) return
    if (isFocusMode) return
    if (window.matchMedia('(pointer: coarse)').matches) return

    const nodeMap = new Map(simulation.nodes().map((node) => [node.conceptId, node]))
    const selection = select(svg)
      .selectAll<SVGGElement, MapNode>('[data-node-id]')
      .datum(function bindNode() {
        return nodeMap.get(this.dataset.nodeId ?? '')!
      })

    const behavior = drag<SVGGElement, MapNode>()
      .on('start', (event: D3DragEvent<SVGGElement, MapNode, MapNode>, node) => {
        if (!event.active) simulation.alphaTarget(0.08).restart()
        node.vx = 0
        node.vy = 0
        node.fx = node.x
        node.fy = node.y
      })
      .on('drag', (event: D3DragEvent<SVGGElement, MapNode, MapNode>, node) => {
        const horizontalRange = Math.min(105, width * 0.09)
        node.fx = Math.max(
          node.halfWidth,
          Math.min(width - node.halfWidth, Math.max(
            node.targetX - horizontalRange,
            Math.min(node.targetX + horizontalRange, event.x),
          )),
        )
        node.fy = Math.max(
          220,
          Math.min(mapHeight - node.halfHeight - 18, event.y),
        )
      })
      .on('end', (event: D3DragEvent<SVGGElement, MapNode, MapNode>, node) => {
        if (!event.active) simulation.alphaTarget(0)
        node.vx = 0
        node.vy = 0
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
  }, [conceptsById, isFocusMode, nodes.length, width])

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
      if (!visibleConceptIds.has(node.conceptId)) return false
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
    <div
      className={[
        'concept-map',
        isFocusMode ? 'concept-map--focus' : '',
        isWorldFocus ? 'concept-map--world-focus' : '',
        isFocusMode ? `concept-map--focus-${focusDensity}` : '',
        `concept-map--reveal-${revealState}`,
      ].filter(Boolean).join(' ')}
      onPointerCancel={() => {
        onHoverRelation(null)
        onHover(null)
      }}
      onPointerLeave={() => {
        onHoverRelation(null)
        onHover(null)
      }}
      ref={containerRef}
    >
      <div className="map-toolbar" aria-label={isFocusMode ? '概念聚焦控制' : '地图缩放控制'}>
        {isFocusMode ? (
          <button
            className="map-toolbar__exit-focus"
            onClick={() => {
              onHoverRelation(null)
              onExitFocus()
            }}
            type="button"
          >
            ← RETURN TO MAP <small>返回全图</small>
          </button>
        ) : (
          <>
            <button aria-label="放大地图" onClick={() => zoomBy(1.25)} type="button">＋</button>
            <button aria-label="缩小地图" onClick={() => zoomBy(0.8)} type="button">−</button>
            <button onClick={resetZoom} type="button">重置</button>
            <button
              aria-pressed={showAllTrajectories}
              className="map-toolbar__trajectory"
              onClick={onToggleTrajectories}
              type="button"
            >
              显示应然方向
            </button>
          </>
        )}
      </div>
      <p className="map-instruction">
        {isFocusMode
          ? 'FOCUS VIEW · 仅显示选中概念与一阶关联节点；点击相关节点可切换聚焦。'
          : 'MAP CONTROLS · 拖动空白处平移，滚轮或按钮缩放；方向键在节点间移动。'}
      </p>
      <svg
        aria-label="World 总体场域、Labor、Work、Action 理论轴与十四个阿伦特概念构成的交互地图"
        className="concept-map__svg"
        data-zoom-transform={transform.toString()}
        ref={svgRef}
        role="group"
        viewBox={`0 0 ${width} ${
          isWorldFocus
            ? worldFocusGraphHeight
            : isFocusMode
              ? focusGraphHeight
              : mapHeight
        }`}
      >
        <g transform={(isFocusMode ? zoomIdentity : transform).toString()}>
          <WorldField
            geometry={worldFieldGeometry}
            isActive={activeId === 'world'}
            isHovered={hoveredConceptId === 'world'}
            onHover={onHover}
            onSelect={onSelect}
            revealState={revealState}
            transitionAnchorRef={transitionAnchorRefs?.world}
          />
          {!isFocusMode && (
            <TheoryAxis revealState={revealState} width={width} />
          )}
          {isWorldFocus ? (
            <WorldFocusRelationLayer
              conceptsById={conceptsById}
              edges={visibleEdges}
              geometry={worldFieldGeometry}
              hoveredConceptId={hoveredConceptId}
              hoveredRelationId={hoveredRelationId}
              mapHeight={worldFocusGraphHeight}
              nodesById={nodesById}
              onHoverRelation={onHoverRelation}
              showLabels={focusDensity === 'normal'}
            />
          ) : (
            <RelationLayer
              activeId={activeId}
              conceptsById={conceptsById}
              edges={visibleEdges}
              hoveredRelationId={hoveredRelationId}
              mapHeight={isFocusMode ? focusGraphHeight : mapHeight}
              mapWidth={width}
              nodesById={nodesById}
              onHoverRelation={onHoverRelation}
              emphasizeConnected={isFocusMode}
              showInlineLabels={!isFocusMode || focusDensity === 'normal'}
              minimumInlineLabelDistance={isFocusMode ? 225 : 0}
              revealState={revealState}
            />
          )}
          <g className="node-layer">
            <AnimatePresence custom={isWorldFocus} initial={false}>
              {nodes.filter((node) => visibleConceptIds.has(node.conceptId)).map((node, revealIndex) => {
                const concept = conceptsById.get(node.conceptId)
                if (!concept || !isNodeConcept(concept)) return null
                const isActive = activeId === concept.id
                const isDimmed = isWorldFocus
                  ? false
                  : !isFocusMode && activeId
                    ? !isActive && !relatedIds.has(concept.id)
                    : false

                return (
                  <motion.g
                    animate={{ opacity: 1 }}
                    custom={isWorldFocus}
                    exit="exit"
                    initial={{ opacity: 0 }}
                    key={concept.id}
                    transition={{ duration: reducedMotion ? 0 : 0.24 }}
                    variants={{
                      exit: (enteringWorldFocus: boolean) => ({
                        opacity: enteringWorldFocus ? 0 : 1,
                      }),
                    }}
                  >
                    <ConceptNode
                      concept={concept}
                      isDimmed={isDimmed}
                      isHovered={hoveredConceptId === concept.id}
                      isRelated={relatedIds.has(concept.id)}
                      isSelected={selectedConceptId === concept.id}
                      isFocusMode={isFocusMode}
                      node={node}
                      onHover={onHover}
                      onNavigate={navigateNode}
                      onSelect={onSelect}
                      revealIndex={revealIndex}
                      revealState={revealState}
                      transitionAnchorRef={
                        concept.kind === 'foundation'
                          ? transitionAnchorRefs?.[concept.primaryStage]
                          : undefined
                      }
                    />
                  </motion.g>
                )
              })}
            </AnimatePresence>
          </g>
          {!isFocusMode && (
            <PositionTrajectoryLayer
              concepts={nodeConcepts}
              focusMode={false}
              nodesById={nodesById}
              selectedConceptId={selectedConceptId}
              showAll={showAllTrajectories}
              width={width}
            />
          )}
          {hoveredConceptId &&
            hoveredNodeConcept &&
            isNodeConcept(hoveredNodeConcept) &&
            nodesById.has(hoveredConceptId) && (
            <ConceptTooltip
              concept={hoveredNodeConcept}
              mapWidth={width}
              node={nodesById.get(hoveredConceptId)!}
            />
          )}
        </g>
      </svg>
      {isFocusMode &&
        selectedConceptId &&
        selectedNodeConcept &&
        isNodeConcept(selectedNodeConcept) &&
        (isPositionTrackOpen ? (
        <FocusPositionTrack
          concept={selectedNodeConcept}
          key={selectedConceptId}
          onClose={() => setIsPositionTrackOpen(false)}
        />
        ) : (
          <button
            aria-label="打开位置轨迹"
            className="focus-position-track__launcher"
            onClick={() => setIsPositionTrackOpen(true)}
            type="button"
          >
            POSITION TRAJECTORY <small>位置轨迹</small>
          </button>
        ))}
      {!isFocusMode && (
        <div className="map-legend" aria-label="节点、位置与权重颜色图例">
          {mapLegendDefinitions.map((definition) => {
            const isOpen = openLegendDefinitionId === definition.id
            const definitionId = `map-legend-definition-${definition.id}`
            const titleId = `${definitionId}-title`

            return (
              <div className="map-legend__item" key={definition.id}>
                <button
                  aria-controls={definitionId}
                  aria-expanded={isOpen}
                  className={`map-legend__term${definition.marker === 'weights' ? ' map-legend__weights' : ''}`}
                  onClick={() => setOpenLegendDefinitionId(isOpen ? null : definition.id)}
                  type="button"
                >
                  {definition.marker === 'field' ? (
                    <i className="legend-field" />
                  ) : definition.marker === 'weights' ? (
                    <>
                      <span>{definition.label}：</span>
                      <b>Labor</b><b>Work</b><b>Action</b>
                    </>
                  ) : (
                    <i className={`legend-dot legend-dot--${definition.marker}`} />
                  )}
                  {definition.marker !== 'weights' && definition.label}
                  <small aria-hidden="true">{isOpen ? '−' : '+'}</small>
                </button>
                {isOpen && (
                  <div
                    aria-labelledby={titleId}
                    className="map-legend__definition"
                    id={definitionId}
                    role="region"
                  >
                    <strong id={titleId}>
                      {definition.titleEn} · {definition.label}
                    </strong>
                    <p>{definition.description}</p>
                    {definition.details && (
                      <dl>
                        {definition.details.map((detail) => (
                          <div key={detail.label}>
                            <dt>{detail.label}</dt>
                            <dd>{detail.description}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
