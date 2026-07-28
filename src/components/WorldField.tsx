import { motion, useReducedMotion } from 'motion/react'
import type { KeyboardEvent, RefCallback } from 'react'
import type { WorldFieldGeometry } from '../utils/worldFieldGeometry.ts'
import type { MapRevealState } from './ConceptNode.tsx'

type WorldFieldProps = {
  geometry: WorldFieldGeometry
  isActive: boolean
  isHovered: boolean
  layer: 'frame' | 'label'
  onHover: (conceptId: string | null) => void
  onSelect: (conceptId: string) => void
  revealState: MapRevealState
  transitionAnchorRef?: RefCallback<SVGRectElement>
}

export function WorldField({
  geometry,
  isActive,
  isHovered,
  layer,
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

  if (layer === 'frame') {
    return (
      <motion.g
        animate={{ opacity: isRevealed ? 1 : 0 }}
        className={classes}
        initial={false}
        transition={{
          delay: revealState === 'revealing' && !reducedMotion ? 0.08 : 0,
          duration: revealState === 'revealing' && !reducedMotion ? 0.5 : 0,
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
        <rect
          className="world-field__fill"
          height={geometry.height}
          rx="8"
          width={geometry.width}
          x={geometry.x}
          y={geometry.y}
        />
        <rect
          className="world-field__border world-field__border--outer"
          height={geometry.height}
          rx="8"
          width={geometry.width}
          x={geometry.x}
          y={geometry.y}
        />
        <rect
          className="world-field__border world-field__border--inner"
          height={geometry.height - 14}
          rx="5"
          width={geometry.width - 14}
          x={geometry.x + 7}
          y={geometry.y + 7}
        />
        <path
          className="world-field__corner"
          d={`M${geometry.x} ${geometry.y + 34}V${geometry.y}H${geometry.x + 34}
              M${geometry.x + geometry.width - 34} ${geometry.y + geometry.height}H${geometry.x + geometry.width}V${geometry.y + geometry.height - 34}`}
        />
      </motion.g>
    )
  }

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onSelect('world')
  }

  return (
    <motion.g
      animate={{
        opacity: isRevealed ? 1 : 0,
      }}
      aria-label="World，世界，总体场域。打开概念详情。"
      className={`${classes} world-field__label`}
      data-concept-trigger="world"
      initial={false}
      onClick={() => onSelect('world')}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover('world')}
      onMouseLeave={() => onHover(null)}
      role="button"
      tabIndex={0}
      transform={`translate(${geometry.labelX} ${geometry.labelY})`}
      transition={{
        delay: revealState === 'revealing' && !reducedMotion ? 0.18 : 0,
        duration: revealState === 'revealing' && !reducedMotion ? 0.38 : 0,
      }}
    >
      <rect height="49" width="180" x="-10" y="-31" />
      <text className="world-field__label-en">WORLD</text>
      <text className="world-field__label-zh" x="72">世界</text>
      <text className="world-field__label-sub" y="14">THE HUMAN IN-BETWEEN</text>
    </motion.g>
  )
}
