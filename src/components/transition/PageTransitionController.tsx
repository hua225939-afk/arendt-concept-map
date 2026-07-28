import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefCallback,
} from 'react'
import { useReducedMotion } from 'motion/react'

export type TransitionStage = 'labor' | 'work' | 'action'
export type TransitionElement = 'world' | TransitionStage

export type PageTransitionPhase =
  | 'home'
  | 'preparing'
  | 'moving'
  | 'dissolving'
  | 'revealing'
  | 'map'
  | 'returning'

export type TransitionRect = {
  top: number
  left: number
  width: number
  height: number
}

export type TransitionGeometry = Record<
  TransitionElement,
  {
    source: TransitionRect
    target: TransitionRect
  }
>

export type TransitionAnchorCallbacks<T extends Element> = Record<
  TransitionElement,
  RefCallback<T>
>

const stages: TransitionStage[] = ['labor', 'work', 'action']
const elements: TransitionElement[] = ['world', ...stages]

function readRect(element: Element): TransitionRect {
  const rect = element.getBoundingClientRect()
  return {
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
  }
}

function rectIsVisible(rect: TransitionRect) {
  return rect.width > 1 && rect.height > 1
}

function geometryIsStable(
  previous: TransitionGeometry | null,
  next: TransitionGeometry,
) {
  if (!previous) return false
  return elements.every((stage) => {
    const before = previous[stage].target
    const after = next[stage].target
    return (
      Math.abs(before.left - after.left) < 0.75 &&
      Math.abs(before.top - after.top) < 0.75 &&
      Math.abs(before.width - after.width) < 0.75 &&
      Math.abs(before.height - after.height) < 0.75
    )
  })
}

export function usePageTransitionController(
  initialPage: 'home' | 'atlas',
) {
  const reducedMotion = useReducedMotion()
  const [phase, setPhase] = useState<PageTransitionPhase>(
    initialPage === 'home' ? 'home' : 'map',
  )
  const [geometry, setGeometry] = useState<TransitionGeometry | null>(null)
  const phaseRef = useRef(phase)
  const sourceElements = useRef<
    Partial<Record<TransitionElement, Element>>
  >({})
  const targetElements = useRef<
    Partial<Record<TransitionElement, Element>>
  >({})

  const updatePhase = useCallback((next: PageTransitionPhase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const registerSourceAnchor = useCallback(
    (stage: TransitionElement, element: Element | null) => {
      if (element) sourceElements.current[stage] = element
      else delete sourceElements.current[stage]
    },
    [],
  )

  const targetAnchorCallbacks = useMemo<TransitionAnchorCallbacks<Element>>(
    () => ({
      world: (element) => {
        if (element) targetElements.current.world = element
        else delete targetElements.current.world
      },
      labor: (element) => {
        if (element) targetElements.current.labor = element
        else delete targetElements.current.labor
      },
      work: (element) => {
        if (element) targetElements.current.work = element
        else delete targetElements.current.work
      },
      action: (element) => {
        if (element) targetElements.current.action = element
        else delete targetElements.current.action
      },
    }),
    [],
  )

  const startForward = useCallback(() => {
    if (phaseRef.current !== 'home') return false
    setGeometry(null)
    updatePhase(reducedMotion ? 'revealing' : 'preparing')
    return true
  }, [reducedMotion, updatePhase])

  const startReturn = useCallback(() => {
    if (phaseRef.current === 'home' || phaseRef.current === 'returning') {
      return false
    }
    setGeometry(null)
    updatePhase(reducedMotion ? 'home' : 'returning')
    return true
  }, [reducedMotion, updatePhase])

  const showImmediately = useCallback(
    (page: 'home' | 'atlas') => {
      setGeometry(null)
      updatePhase(page === 'home' ? 'home' : 'map')
    },
    [updatePhase],
  )

  useLayoutEffect(() => {
    if (phase !== 'preparing') return

    let frameId = 0
    let preparationTimeoutId = 0
    let attempts = 0
    let stableFrames = 0
    let previous: TransitionGeometry | null = null
    const startedAt = Date.now()

    function measure() {
      attempts += 1
      const hasAllElements = elements.every(
        (stage) =>
          sourceElements.current[stage] && targetElements.current[stage],
      )

      if (hasAllElements) {
        const next = Object.fromEntries(
          elements.map((stage) => [
            stage,
            {
              source: readRect(sourceElements.current[stage]!),
              target: readRect(targetElements.current[stage]!),
            },
          ]),
        ) as TransitionGeometry

        const hasUsableRects = elements.every(
          (stage) =>
            rectIsVisible(next[stage].source) &&
            rectIsVisible(next[stage].target),
        )

        if (hasUsableRects) {
          stableFrames = geometryIsStable(previous, next)
            ? stableFrames + 1
            : 0
          previous = next

          if (stableFrames >= 2) {
            setGeometry(next)
            const remainingPreparation = Math.max(
              0,
              240 - (Date.now() - startedAt),
            )
            preparationTimeoutId = window.setTimeout(
              () => updatePhase('moving'),
              remainingPreparation,
            )
            return
          }
        }
      }

      if (attempts >= 30) {
        updatePhase('revealing')
        return
      }
      frameId = window.requestAnimationFrame(measure)
    }

    frameId = window.requestAnimationFrame(measure)
    return () => {
      window.cancelAnimationFrame(frameId)
      window.clearTimeout(preparationTimeoutId)
    }
  }, [phase, updatePhase])

  useEffect(() => {
    let timeoutId = 0

    if (phase === 'moving') {
      timeoutId = window.setTimeout(() => updatePhase('dissolving'), 900)
    } else if (phase === 'dissolving') {
      timeoutId = window.setTimeout(() => updatePhase('revealing'), 250)
    } else if (phase === 'revealing') {
      timeoutId = window.setTimeout(
        () => {
          setGeometry(null)
          updatePhase('map')
        },
        reducedMotion ? 260 : 1350,
      )
    } else if (phase === 'returning') {
      timeoutId = window.setTimeout(() => updatePhase('home'), 350)
    }

    return () => window.clearTimeout(timeoutId)
  }, [phase, reducedMotion, updatePhase])

  return {
    geometry,
    phase,
    reducedMotion: Boolean(reducedMotion),
    showImmediately,
    registerSourceAnchor,
    startForward,
    startReturn,
    targetAnchorCallbacks,
  }
}
