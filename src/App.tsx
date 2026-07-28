import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { ConceptDetailPanel } from './components/ConceptDetailPanel.tsx'
import { ConceptListView } from './components/ConceptListView.tsx'
import { ConceptMap } from './components/ConceptMap.tsx'
import { ModeNavigation } from './components/ModeNavigation.tsx'
import { concepts, conceptsById } from './data/concepts.ts'
import type { ViewMode } from './types/map.ts'
import { createMapEdges } from './utils/layoutConcepts.ts'
import './styles/app.css'

type HashState = {
  mode: ViewMode
  selectedConceptId: string | null
}

function readHash(): HashState {
  const [rawMode, rawValue] = window.location.hash.replace(/^#/, '').split('/')
  const mode: ViewMode = rawMode === 'list' ? 'list' : 'map'
  const candidateId = rawValue ? decodeURIComponent(rawValue) : null

  return {
    mode,
    selectedConceptId:
      candidateId && conceptsById.has(candidateId) ? candidateId : null,
  }
}

function App() {
  const [initialHash] = useState(() => readHash())
  const [mode, setMode] = useState<ViewMode>(initialHash.mode)
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(
    initialHash.selectedConceptId,
  )
  const [hoveredConceptId, setHoveredConceptId] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()
  const edges = useMemo(() => createMapEdges(concepts), [])
  const selectedConcept = selectedConceptId
    ? conceptsById.get(selectedConceptId) ?? null
    : null

  useEffect(() => {
    if (!window.location.hash) window.history.replaceState(null, '', '#map')

    function handleHashChange() {
      const next = readHash()
      setMode(next.mode)
      setSelectedConceptId(next.selectedConceptId)
      setHoveredConceptId(null)
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  function writeHash(nextMode: ViewMode, conceptId: string | null) {
    const nextHash = `#${nextMode}${conceptId ? `/${encodeURIComponent(conceptId)}` : ''}`
    if (window.location.hash !== nextHash) window.location.hash = nextHash
  }

  function changeMode(nextMode: ViewMode) {
    setMode(nextMode)
    setHoveredConceptId(null)
    writeHash(nextMode, selectedConceptId)
  }

  function selectConcept(conceptId: string) {
    setSelectedConceptId(conceptId)
    writeHash(mode, conceptId)
  }

  function closeDetail() {
    const previousId = selectedConceptId
    setSelectedConceptId(null)
    writeHash(mode, null)
    window.requestAnimationFrame(() => {
      if (previousId) {
        document
          .querySelector<HTMLElement>(`[data-node-id="${previousId}"]`)
          ?.focus()
      }
    })
  }

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">跳到主要内容</a>
      <header className="site-header">
        <a
          className="site-brand"
          href="#map"
          onClick={() => setMode('map')}
        >
          <span>Hannah Arendt</span>
          <strong>概念地图</strong>
        </a>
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
              className="map-page"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              key="map"
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
            >
              <header className="map-page__header">
                <div>
                  <p className="page-header__eyebrow">Vita Activa · Interactive Map</p>
                  <h1>从生命必然性，到共同世界与公共行动</h1>
                </div>
                <p>
                  横向位置由概念对 Labor、Work、Action 的定性权重共同决定。
                  这条轴是理论分析方向，不是严格的时间顺序、进化过程或简单价值等级。
                </p>
              </header>

              <ConceptMap
                concepts={concepts}
                conceptsById={conceptsById}
                edges={edges}
                hoveredConceptId={hoveredConceptId}
                onHover={setHoveredConceptId}
                onSelect={selectConcept}
                selectedConceptId={selectedConceptId}
              />
            </motion.main>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {selectedConcept && (
          <>
            <motion.button
              animate={{ opacity: 1 }}
              aria-label="关闭概念详情"
              className="detail-backdrop"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              onClick={closeDetail}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
              type="button"
            />
            <ConceptDetailPanel
              concept={selectedConcept}
              key={selectedConcept.id}
              onClose={closeDetail}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
