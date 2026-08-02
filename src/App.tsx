import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ConceptDetailPanel } from './components/ConceptDetailPanel.tsx'
import { FocusSplitLayout } from './components/FocusSplitLayout.tsx'
import { ConceptListView } from './components/ConceptListView.tsx'
import { ConceptMap } from './components/ConceptMap.tsx'
import { ConclusionView } from './components/ConclusionView.tsx'
import { GuidedReadingView } from './components/GuidedReadingView.tsx'
import { LandingPage } from './components/landing/LandingPage.tsx'
import { ModeNavigation } from './components/ModeNavigation.tsx'
import {
  usePageTransitionController,
} from './components/transition/PageTransitionController.tsx'
import { TransitionOverlay } from './components/transition/TransitionOverlay.tsx'
import { concepts, conceptsById } from './data/concepts.ts'
import type { ViewMode } from './types/map.ts'
import { createMapEdges } from './utils/layoutConcepts.ts'
import './styles/app.css'

type HashState = {
  page: 'home' | 'atlas'
  mode: ViewMode
  selectedConceptId: string | null
}

function readHash(): HashState {
  const [rawMode, rawValue] = window.location.hash.replace(/^#/, '').split('/')
  if (
    !rawMode ||
    rawMode === 'home' ||
    (rawMode !== 'map' &&
      rawMode !== 'list' &&
      rawMode !== 'guide' &&
      rawMode !== 'conclusion')
  ) {
    return {
      page: 'home',
      mode: 'map',
      selectedConceptId: null,
    }
  }

  const requestedMode: ViewMode =
    rawMode === 'list'
      ? 'list'
      : rawMode === 'guide'
        ? 'guide'
        : rawMode === 'conclusion'
          ? 'conclusion'
          : 'map'
  const candidateId = rawValue ? decodeURIComponent(rawValue) : null
  const selectedConceptId =
    candidateId && conceptsById.has(candidateId) ? candidateId : null

  return {
    page: 'atlas',
    mode: selectedConceptId ? 'map' : requestedMode,
    selectedConceptId,
  }
}

function App() {
  const [initialHash] = useState(() => readHash())
  const [mode, setMode] = useState<ViewMode>(initialHash.mode)
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(
    initialHash.selectedConceptId,
  )
  const [hoveredConceptId, setHoveredConceptId] = useState<string | null>(null)
  const [hoveredRelationId, setHoveredRelationId] = useState<string | null>(null)
  const [showAllTrajectories, setShowAllTrajectories] = useState(false)
  const [conceptHistory, setConceptHistory] = useState<string[]>([])
  const detailTriggerRef = useRef<HTMLElement | null>(null)
  const pendingHomeNavigationRef = useRef(false)
  const pendingMapNavigationRef = useRef(false)
  const reducedMotion = useReducedMotion()
  const pageTransition = usePageTransitionController(initialHash.page)
  const { phase } = pageTransition
  const showTransitionPageImmediately = pageTransition.showImmediately
  const edges = useMemo(() => createMapEdges(concepts), [])
  const selectedConcept = selectedConceptId
    ? conceptsById.get(selectedConceptId) ?? null
    : null

  useEffect(() => {
    if (!window.location.hash) window.history.replaceState(null, '', '#home')

    function handleLocationChange() {
      const next = readHash()
      showTransitionPageImmediately(next.page)
      setMode(next.mode)
      setSelectedConceptId(next.selectedConceptId)
      setHoveredConceptId(null)
      setHoveredRelationId(null)
      setConceptHistory([])
    }

    window.addEventListener('hashchange', handleLocationChange)
    window.addEventListener('popstate', handleLocationChange)
    return () => {
      window.removeEventListener('hashchange', handleLocationChange)
      window.removeEventListener('popstate', handleLocationChange)
    }
  }, [showTransitionPageImmediately])

  useEffect(() => {
    if (phase === 'map' && pendingMapNavigationRef.current) {
      pendingMapNavigationRef.current = false
      window.history.pushState(null, '', '#map')
    }
    if (phase === 'home' && pendingHomeNavigationRef.current) {
      pendingHomeNavigationRef.current = false
      window.history.pushState(null, '', '#home')
    }
  }, [phase])

  useEffect(() => {
    if (!selectedConcept) return

    function handleEscape(event: KeyboardEvent) {
      if (document.querySelector('.argument-map.is-expanded')) return
      if (event.key === 'Escape') closeDetail()
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  })

  function writeHash(
    nextMode: ViewMode,
    conceptId: string | null,
    replace = false,
  ) {
    const nextHash = `#${nextMode}${conceptId ? `/${encodeURIComponent(conceptId)}` : ''}`
    if (window.location.hash === nextHash) return
    window.history[replace ? 'replaceState' : 'pushState'](null, '', nextHash)
  }

  function changeMode(nextMode: ViewMode) {
    pageTransition.showImmediately('atlas')
    setMode(nextMode)
    setSelectedConceptId(null)
    setHoveredConceptId(null)
    setHoveredRelationId(null)
    setConceptHistory([])
    writeHash(nextMode, null)
  }

  function enterAtlas() {
    if (!pageTransition.startForward()) return
    pendingMapNavigationRef.current = true
    setMode('map')
    setSelectedConceptId(null)
    setHoveredConceptId(null)
    setHoveredRelationId(null)
    setConceptHistory([])
  }

  function returnHome() {
    if (!pageTransition.startReturn()) return
    pendingHomeNavigationRef.current = true
    setSelectedConceptId(null)
    setHoveredConceptId(null)
    setHoveredRelationId(null)
    setConceptHistory([])
  }

  function selectConcept(conceptId: string) {
    setHoveredConceptId(null)
    setHoveredRelationId(null)
    if (!selectedConceptId) {
      const activeElement = document.activeElement instanceof HTMLElement
        ? document.activeElement.closest<HTMLElement>('[data-concept-trigger], [data-node-id]')
        : null
      detailTriggerRef.current =
        activeElement ??
        document.querySelector<HTMLElement>(
          `[data-concept-trigger="${conceptId}"], [data-node-id="${conceptId}"]`,
        )
    }
    if (selectedConceptId && selectedConceptId !== conceptId) {
      setConceptHistory((history) => [...history, selectedConceptId])
    }
    setMode('map')
    setSelectedConceptId(conceptId)
    writeHash('map', conceptId)
  }

  function goBackConcept() {
    const previousId = conceptHistory.at(-1)
    if (!previousId) return
    setConceptHistory((history) => history.slice(0, -1))
    setSelectedConceptId(previousId)
    setHoveredConceptId(null)
    setHoveredRelationId(null)
    writeHash('map', previousId, true)
  }

  function closeDetail() {
    const previousId = selectedConceptId
    setSelectedConceptId(null)
    setHoveredConceptId(null)
    setHoveredRelationId(null)
    setConceptHistory([])
    writeHash('map', null)
    window.requestAnimationFrame(() => {
      const storedTrigger = detailTriggerRef.current
      const fallback = previousId
        ? document.querySelector<HTMLElement>(`[data-concept-trigger="${previousId}"], [data-node-id="${previousId}"]`)
        : null
      if (storedTrigger?.isConnected) storedTrigger.focus()
      else fallback?.focus()
      detailTriggerRef.current = null
    })
  }

  const showHome = phase !== 'map'
  const showMap = phase !== 'home'
  const transitionIsActive = phase !== 'home' && phase !== 'map'
  const mapRevealState =
    phase === 'revealing'
      ? 'revealing'
      : phase === 'map' || phase === 'returning'
        ? 'visible'
        : 'hidden'
  const mapChromeIsVisible = mapRevealState !== 'hidden'
  const mapChromeTransition = {
    duration:
      mapRevealState === 'revealing' && !reducedMotion
        ? 0.46
        : 0,
    ease: [0.22, 0.72, 0.25, 1] as const,
  }

  return (
    <div
      className={[
        'page-transition-root',
        `page-transition-root--${phase}`,
        transitionIsActive ? 'page-transition-root--active' : '',
      ].filter(Boolean).join(' ')}
    >
      <div aria-hidden="true" className="archive-paper-background" />
      {showMap && (
        <div
          aria-hidden={mapRevealState === 'hidden' ? true : undefined}
          className="page-surface page-surface--map"
          inert={mapRevealState === 'hidden' ? true : undefined}
        >
          <div className={`site-shell ${selectedConcept ? 'site-shell--focus' : ''}`}>
            <div className="site-content">
              <a className="skip-link" href="#main-content">跳到主要内容</a>
              <motion.header
                animate={{
                  filter: mapChromeIsVisible ? 'blur(0px)' : 'blur(3px)',
                  opacity: mapChromeIsVisible ? 1 : 0,
                  y: mapChromeIsVisible ? 0 : -8,
                }}
                className="site-header"
                initial={false}
                transition={mapChromeTransition}
              >
                <div className="site-header__identity">
                  <button className="home-link" onClick={returnHome} type="button">
                    <span aria-hidden="true">←</span>
                    返回首页
                  </button>
                  <a
                    className="site-brand"
                    href="#map"
                    onClick={(event) => {
                      event.preventDefault()
                      changeMode('map')
                    }}
                  >
                    <span>Hannah Arendt</span>
                    <strong>CONCEPT MAP</strong>
                    <small>概念地图</small>
                  </a>
                </div>
                <ModeNavigation mode={mode} onChange={changeMode} />
              </motion.header>

              <div id="main-content">
                <AnimatePresence mode="wait">
                  {mode === 'list' ? (
                    <motion.div
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
                      initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
                      key="list"
                      transition={{ duration: reducedMotion ? 0 : 0.2 }}
                    >
                      <ConceptListView concepts={concepts} onSelect={selectConcept} />
                    </motion.div>
                  ) : mode === 'guide' ? (
                    <motion.div
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
                      initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
                      key="guide"
                      transition={{ duration: reducedMotion ? 0 : 0.2 }}
                    >
                      <GuidedReadingView
                        conceptsById={conceptsById}
                        onSelect={selectConcept}
                      />
                    </motion.div>
                  ) : mode === 'conclusion' ? (
                    <motion.div
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
                      initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
                      key="conclusion"
                      transition={{ duration: reducedMotion ? 0 : 0.2 }}
                    >
                      <ConclusionView onSelect={selectConcept} />
                    </motion.div>
                  ) : (
                    <motion.main
                      animate={{ opacity: mapChromeIsVisible ? 1 : 0 }}
                      className={`map-page ${selectedConcept ? 'map-page--focus' : ''}`}
                      exit={{ opacity: 0 }}
                      initial={false}
                      key="map"
                      transition={{
                        duration:
                          mapRevealState === 'revealing' && !reducedMotion
                            ? 0.38
                            : 0,
                      }}
                    >
                      <motion.header
                        aria-hidden={selectedConcept ? true : undefined}
                        className="map-page__header"
                        initial={false}
                      >
                        <motion.div
                          animate={{
                            filter: mapChromeIsVisible ? 'blur(0px)' : 'blur(4px)',
                            opacity: mapChromeIsVisible ? 1 : 0,
                            y: mapChromeIsVisible ? 0 : 18,
                          }}
                          initial={false}
                          transition={{
                            ...mapChromeTransition,
                            delay:
                              mapRevealState === 'revealing' && !reducedMotion
                                ? 0.08
                                : 0,
                          }}
                        >
                          <p className="page-header__eyebrow">Vita Activa · Interactive Map</p>
                          <h1>从生命必然性，到共同世界与公共行动</h1>
                        </motion.div>
                        <motion.p
                          animate={{
                            filter: mapChromeIsVisible ? 'blur(0px)' : 'blur(4px)',
                            opacity: mapChromeIsVisible ? 1 : 0,
                            y: mapChromeIsVisible ? 0 : 14,
                          }}
                          initial={false}
                          transition={{
                            ...mapChromeTransition,
                            delay:
                              mapRevealState === 'revealing' && !reducedMotion
                                ? 0.22
                                : 0,
                          }}
                        >
                          横向位置由概念对 Labor、Work、Action 的定性权重共同决定。
                          三者是并存的活动维度，不是时间顺序、进化过程或简单价值等级。
                        </motion.p>
                      </motion.header>

                      <FocusSplitLayout
                        isActive={Boolean(selectedConcept)}
                        map={
                          <ConceptMap
                            concepts={concepts}
                            conceptsById={conceptsById}
                            edges={edges}
                            hoveredConceptId={hoveredConceptId}
                            hoveredRelationId={hoveredRelationId}
                            onExitFocus={closeDetail}
                            onHover={setHoveredConceptId}
                            onHoverRelation={setHoveredRelationId}
                            onSelect={selectConcept}
                            onToggleTrajectories={() => setShowAllTrajectories((value) => !value)}
                            revealState={mapRevealState}
                            selectedConceptId={selectedConceptId}
                            showAllTrajectories={showAllTrajectories}
                            transitionAnchorRefs={pageTransition.targetAnchorCallbacks}
                          />
                        }
                        detail={
                          <AnimatePresence mode="wait">
                          {selectedConcept && (
                            <ConceptDetailPanel
                              canGoBack={conceptHistory.length > 0}
                              concept={selectedConcept}
                              conceptsById={conceptsById}
                              edges={edges}
                              key={selectedConcept.id}
                              onBack={goBackConcept}
                              onClose={closeDetail}
                              onSelectRelated={selectConcept}
                            />
                          )}
                          </AnimatePresence>
                        }
                      />
                    </motion.main>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      )}

      {showHome && (
        <div
          aria-hidden={phase === 'returning' ? undefined : false}
          className="page-surface page-surface--home"
        >
          <LandingPage
            onEnter={enterAtlas}
            phase={phase}
            registerSourceAnchor={pageTransition.registerSourceAnchor}
          />
        </div>
      )}

      {!pageTransition.reducedMotion && (
        <TransitionOverlay
          geometry={pageTransition.geometry}
          phase={phase}
        />
      )}
    </div>
  )
}

export default App
