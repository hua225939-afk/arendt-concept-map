import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ConceptDetailPanel } from './components/ConceptDetailPanel.tsx'
import { ConceptListView } from './components/ConceptListView.tsx'
import { ConceptMap } from './components/ConceptMap.tsx'
import { LandingPage } from './components/landing/LandingPage.tsx'
import { ModeNavigation } from './components/ModeNavigation.tsx'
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
    (rawMode !== 'map' && rawMode !== 'list')
  ) {
    return {
      page: 'home',
      mode: 'map',
      selectedConceptId: null,
    }
  }

  const requestedMode: ViewMode = rawMode === 'list' ? 'list' : 'map'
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
  const [page, setPage] = useState(initialHash.page)
  const [mode, setMode] = useState<ViewMode>(initialHash.mode)
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(
    initialHash.selectedConceptId,
  )
  const [hoveredConceptId, setHoveredConceptId] = useState<string | null>(null)
  const [hoveredRelationId, setHoveredRelationId] = useState<string | null>(null)
  const [showAllTrajectories, setShowAllTrajectories] = useState(false)
  const [conceptHistory, setConceptHistory] = useState<string[]>([])
  const detailTriggerRef = useRef<HTMLElement | null>(null)
  const reducedMotion = useReducedMotion()
  const edges = useMemo(() => createMapEdges(concepts), [])
  const selectedConcept = selectedConceptId
    ? conceptsById.get(selectedConceptId) ?? null
    : null

  useEffect(() => {
    if (!window.location.hash) window.history.replaceState(null, '', '#home')

    function handleLocationChange() {
      const next = readHash()
      setPage(next.page)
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
  }, [])

  useEffect(() => {
    if (!selectedConcept) return

    function handleEscape(event: KeyboardEvent) {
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
    setPage('atlas')
    setMode(nextMode)
    setSelectedConceptId(null)
    setHoveredConceptId(null)
    setHoveredRelationId(null)
    setConceptHistory([])
    writeHash(nextMode, null)
  }

  function enterAtlas() {
    setPage('atlas')
    setMode('map')
    setSelectedConceptId(null)
    setHoveredConceptId(null)
    setHoveredRelationId(null)
    setConceptHistory([])
    writeHash('map', null)
  }

  function returnHome() {
    setPage('home')
    setSelectedConceptId(null)
    setHoveredConceptId(null)
    setHoveredRelationId(null)
    setConceptHistory([])
    window.history.pushState(null, '', '#home')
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

  if (page === 'home') {
    return <LandingPage onEnter={enterAtlas} />
  }

  return (
    <div className={`site-shell ${selectedConcept ? 'site-shell--focus' : ''}`}>
      <div className="site-content">
        <a className="skip-link" href="#main-content">跳到主要内容</a>
        <header className="site-header">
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
        </header>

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
            ) : (
              <motion.main
                animate={{ opacity: 1 }}
                className={`map-page ${selectedConcept ? 'map-page--focus' : ''}`}
                exit={{ opacity: 0 }}
                initial={{ opacity: 0 }}
                key="map"
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
              >
                <header aria-hidden={selectedConcept ? true : undefined} className="map-page__header">
                  <div>
                    <p className="page-header__eyebrow">Vita Activa · Interactive Map</p>
                    <h1>从生命必然性，到共同世界与公共行动</h1>
                  </div>
                  <p>
                    横向位置由概念对 Labor、Work、Action 的定性权重共同决定。
                    三者是并存的活动维度，不是时间顺序、进化过程或简单价值等级。
                  </p>
                </header>

                <div className="map-focus-layout">
                  <div className="map-focus-layout__map">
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
                      selectedConceptId={selectedConceptId}
                      showAllTrajectories={showAllTrajectories}
                    />
                  </div>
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
                </div>
              </motion.main>
            )}
          </AnimatePresence>
        </div>
      </div>

    </div>
  )
}

export default App
