import { motion, useReducedMotion } from 'motion/react'
import type { KeyboardEvent, RefCallback } from 'react'
import type { WorldFieldGeometry } from '../utils/worldFieldGeometry.ts'
import type { MapRevealState } from './ConceptNode.tsx'

type WorldFieldProps = {
  geometry: WorldFieldGeometry
  isActive: boolean
  isHovered: boolean
  onHover: (conceptId: string | null) => void
  onSelect: (conceptId: string) => void
  revealState: MapRevealState
  transitionAnchorRef?: RefCallback<SVGRectElement>
}

export function WorldField({
  geometry,
  isActive,
  isHovered,
  onHover,
  onSelect,
  revealState,
  transitionAnchorRef,
}: WorldFieldProps) {
  const reducedMotion = useReducedMotion()
  const isRevealed = revealState !== 'hidden'
  const classes = [
    'world-field',
    isActive ? 'is-active' : '',
    isHovered ? 'is-hovered' : '',
  ].filter(Boolean).join(' ')

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onSelect('world')
  }

  return (
    <motion.g
      animate={{ opacity: isRevealed ? 1 : 0 }}
      className={classes}
      initial={false}
      transition={{
        delay: revealState === 'revealing' && !reducedMotion ? 0.04 : 0,
        duration: revealState === 'revealing' && !reducedMotion ? 0.72 : 0,
        ease: 'easeOut',
      }}
    >
      <rect
        className="world-field__transition-anchor"
        height={geometry.height}
        ref={transitionAnchorRef}
        width={geometry.width}
        x={geometry.x}
        y={geometry.y}
      />
      <text
        className="world-field__word"
        fontSize={geometry.fontSize}
        lengthAdjust="spacingAndGlyphs"
        textAnchor="middle"
        textLength={geometry.width}
        x={geometry.centerX}
        y={geometry.worldBaselineY}
      >
        WORLD
      </text>
      <text
        className="world-field__chinese"
        textAnchor="middle"
        x={geometry.centerX}
        y={geometry.chineseY}
      >
        世界
      </text>
      <text
        className="world-field__subtitle"
        textAnchor="middle"
        x={geometry.centerX}
        y={geometry.subtitleY}
      >
        THE HUMAN IN-BETWEEN
      </text>
      <g
        aria-label="World，世界，总体场域。打开概念详情。"
        className="world-field__entry"
        data-concept-trigger="world"
        onBlur={() => onHover(null)}
        onClick={() => onSelect('world')}
        onFocus={() => onHover('world')}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => onHover('world')}
        onMouseLeave={() => onHover(null)}
        role="button"
        tabIndex={0}
      >
        <rect
          height={geometry.hitHeight}
          width={geometry.hitWidth}
          x={geometry.hitX}
          y={geometry.hitY}
        />
        <line
          className="world-field__focus-mark"
          x1={geometry.centerX - geometry.hitWidth * 0.22}
          x2={geometry.centerX + geometry.hitWidth * 0.22}
          y1={geometry.hitY + geometry.hitHeight - 3}
          y2={geometry.hitY + geometry.hitHeight - 3}
        />
      </g>
    </motion.g>
  )
}
