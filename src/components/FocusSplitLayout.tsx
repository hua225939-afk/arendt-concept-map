import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'

const storageKey = 'arendt-atlas:focus-detail-width'
const defaultDetailRatio = 0.42
const minimumDetailWidth = 420
const minimumMapWidth = 260
const separatorWidth = 12

function clampDetailWidth(width: number, containerWidth: number): number {
  const maximum = Math.max(
    minimumDetailWidth,
    containerWidth - minimumMapWidth - separatorWidth,
  )
  return Math.max(minimumDetailWidth, Math.min(width, maximum))
}

type FocusSplitLayoutProps = {
  detail: ReactNode
  isActive: boolean
  map: ReactNode
}

export function FocusSplitLayout({
  detail,
  isActive,
  map,
}: FocusSplitLayoutProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const animationFrameRef = useRef(0)
  const pendingWidthRef = useRef<number | null>(null)
  const dragWidthRef = useRef<number | null>(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const [detailWidth, setDetailWidth] = useState<number | null>(() => {
    const stored = window.localStorage.getItem(storageKey)
    const parsed = stored ? Number.parseFloat(stored) : Number.NaN
    return Number.isFinite(parsed) ? parsed : null
  })
  const [isDragging, setIsDragging] = useState(false)

  const defaultWidth = containerWidth * defaultDetailRatio
  const resolvedDetailWidth = containerWidth
    ? clampDetailWidth(detailWidth ?? defaultWidth, containerWidth)
    : 0

  const commitPendingWidth = useCallback(() => {
    animationFrameRef.current = 0
    if (pendingWidthRef.current === null) return
    setDetailWidth(pendingWidthRef.current)
    pendingWidthRef.current = null
  }, [])

  const scheduleWidth = useCallback((nextWidth: number) => {
    const element = containerRef.current
    if (!element) return
    const clampedWidth = clampDetailWidth(nextWidth, element.clientWidth)
    pendingWidthRef.current = clampedWidth
    dragWidthRef.current = clampedWidth
    if (!animationFrameRef.current) {
      animationFrameRef.current = window.requestAnimationFrame(commitPendingWidth)
    }
  }, [commitPendingWidth])

  const resetWidth = useCallback(() => {
    const element = containerRef.current
    if (!element) return
    setDetailWidth(clampDetailWidth(element.clientWidth * defaultDetailRatio, element.clientWidth))
    dragWidthRef.current = null
    window.localStorage.removeItem(storageKey)
  }, [])

  useLayoutEffect(() => {
    const element = containerRef.current
    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      const nextContainerWidth = Math.round(entry.contentRect.width)
      setContainerWidth(nextContainerWidth)
      setDetailWidth((current) =>
        current === null
          ? null
          : clampDetailWidth(current, nextContainerWidth),
      )
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => () => {
    if (animationFrameRef.current) {
      window.cancelAnimationFrame(animationFrameRef.current)
    }
    document.body.classList.remove('is-resizing-focus-layout')
  }, [])

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragWidthRef.current = resolvedDetailWidth
    setIsDragging(true)
    document.body.classList.add('is-resizing-focus-layout')
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return
    const bounds = containerRef.current?.getBoundingClientRect()
    if (!bounds) return
    scheduleWidth(bounds.right - event.clientX)
  }

  function finishDragging(event: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    setIsDragging(false)
    document.body.classList.remove('is-resizing-focus-layout')
    const finalWidth = dragWidthRef.current ?? resolvedDetailWidth
    window.localStorage.setItem(storageKey, String(Math.round(finalWidth)))
    dragWidthRef.current = null
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Home') {
      event.preventDefault()
      resetWidth()
      return
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    scheduleWidth(
      resolvedDetailWidth + (event.key === 'ArrowLeft' ? 24 : -24),
    )
  }

  return (
    <div
      className={`map-focus-layout${isActive ? ' is-active' : ''}${isDragging ? ' is-resizing' : ''}`}
      ref={containerRef}
      style={isActive && resolvedDetailWidth
        ? { gridTemplateColumns: `minmax(0, 1fr) ${separatorWidth}px ${resolvedDetailWidth}px` }
        : undefined}
    >
      <div className="map-focus-layout__map">{map}</div>
      {isActive && (
        <div
          aria-label="调整概念关系图与详情面板宽度"
          aria-orientation="vertical"
          aria-valuemax={Math.max(minimumDetailWidth, containerWidth - minimumMapWidth - separatorWidth)}
          aria-valuemin={minimumDetailWidth}
          aria-valuenow={Math.round(resolvedDetailWidth || minimumDetailWidth)}
          className="map-focus-layout__separator"
          onDoubleClick={resetWidth}
          onKeyDown={handleKeyDown}
          onPointerCancel={finishDragging}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDragging}
          role="separator"
          tabIndex={0}
        >
          <span aria-hidden="true" />
        </div>
      )}
      {detail}
    </div>
  )
}
