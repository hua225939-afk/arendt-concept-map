import { motion, useReducedMotion } from 'motion/react'
import type { KeyboardEvent, RefCallback } from 'react'
import { conceptIconMap } from '../data/conceptIcons.ts'
import type { NodeConcept } from '../types/concept.ts'
import type { MapNode } from '../types/map.ts'

export type MapRevealState = 'hidden' | 'revealing' | 'visible'

type ConceptNodeProps = {
  concept: NodeConcept
  node: MapNode
  isSelected: boolean
  isRelated: boolean
  isHovered: boolean
  isDimmed: boolean
  onHover: (conceptId: string | null) => void
  onSelect: (conceptId: string) => void
  onNavigate: (conceptId: string, key: string) => void
  isFocusMode: boolean
  revealIndex: number
  revealState: MapRevealState
  transitionAnchorRef?: RefCallback<SVGCircleElement>
}

const stageColors = {
  labor: '#b85f4a',
  work: '#547b70',
  action: '#5d67a7',
} as const

const focusLabelLines: Partial<Record<string, [string, string]>> = {
  fabrication: ['FABRI', 'CATION'],
  'human-rights': ['HUMAN', 'RIGHTS'],
  'common-world': ['COMMON', 'WORLD'],
  'homo-faber': ['HOMO', 'FABER'],
}

export function ConceptNode({
  concept,
  node,
  isSelected,
  isRelated,
  isHovered,
  isDimmed,
  onHover,
  onSelect,
  onNavigate,
  isFocusMode,
  revealIndex,
  revealState,
  transitionAnchorRef,
}: ConceptNodeProps) {
  const reducedMotion = useReducedMotion()
  const circumference = 2 * Math.PI * (node.radius + 5)
  const weights = [
    ['labor', concept.stageWeights.labor],
    ['work', concept.stageWeights.work],
    ['action', concept.stageWeights.action],
  ] as const
  let offset = 0
  const ConceptIcon = conceptIconMap[concept.id]
  const iconSize = isFocusMode
    ? isSelected ? 27 : 18
    : isSelected ? 19 : 15
  const isLongFocusLabel = isFocusMode && Boolean(focusLabelLines[concept.id])
  const relatedLabelLines =
    isFocusMode && !isSelected ? focusLabelLines[concept.id] : undefined
  const glassGradientId = `concept-glass-${concept.id}`
  const isFoundation = concept.kind === 'foundation'
  const isRevealed = revealState !== 'hidden'
  const revealDelay = isFoundation
    ? 0.3 + revealIndex * 0.12
    : 0.75 + Math.max(0, revealIndex - 3) * 0.075

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(concept.id)
      return
    }

    if (event.key.startsWith('Arrow')) {
      event.preventDefault()
      onNavigate(concept.id, event.key)
    }
  }

  return (
    <g
      aria-label={`${concept.labelZh}，${concept.labelEn}。主要理论区域 ${concept.primaryStage}。Labor ${(concept.stageWeights.labor * 100).toFixed(0)}%，Work ${(concept.stageWeights.work * 100).toFixed(0)}%，Action ${(concept.stageWeights.action * 100).toFixed(0)}%。`}
      aria-pressed={isSelected}
      className={[
        'concept-node',
        `concept-node--${concept.kind}`,
        isSelected ? 'is-selected' : '',
        isRelated ? 'is-related' : '',
        isHovered ? 'is-hovered' : '',
        isDimmed ? 'is-dimmed' : '',
        isLongFocusLabel ? 'has-long-label' : '',
        relatedLabelLines ? 'has-multiline-label' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-node-id={concept.id}
      onBlur={() => onHover(null)}
      onClick={() => onSelect(concept.id)}
      onFocus={() => onHover(concept.id)}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover(concept.id)}
      onMouseLeave={() => onHover(null)}
      role="button"
      tabIndex={0}
      transform={`translate(${node.x} ${node.y})`}
    >
      {isFocusMode && isRelated && (
        <defs>
          <linearGradient id={glassGradientId} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
            <stop offset="48%" stopColor="#eef3ef" stopOpacity="0.56" />
            <stop offset="100%" stopColor="#dce5e1" stopOpacity="0.72" />
          </linearGradient>
        </defs>
      )}
      {isFoundation && (
        <circle
          aria-hidden="true"
          className="concept-node__transition-anchor"
          r={node.radius}
          ref={transitionAnchorRef}
        />
      )}
      <motion.g
        animate={
          isRevealed
            ? { opacity: 1, scale: 1, y: 0 }
            : { opacity: 0, scale: 0.94, y: 10 }
        }
        initial={false}
        transition={{
          delay:
            revealState === 'revealing' && !reducedMotion
              ? revealDelay
              : 0,
          duration:
            revealState === 'revealing' && !reducedMotion
              ? 0.42
              : 0,
          ease: [0.22, 0.72, 0.25, 1],
        }}
      >
        <circle
          className="concept-node__hit"
          r={
            isFocusMode
              ? isSelected ? node.radius + 8 : node.radius
              : node.radius + 10
          }
        />
        <circle className="concept-node__halo" r={node.radius + 10} />
        <circle
          className="concept-node__body"
          r={node.radius}
          style={isFocusMode && isRelated
            ? { fill: `url(#${glassGradientId})` }
            : undefined}
        />

        {weights.map(([stage, weight]) => {
          const dashLength = circumference * weight
          const dashOffset = -offset
          offset += dashLength
          return (
            <circle
              className="concept-node__weight-ring"
              cx="0"
              cy="0"
              fill="none"
              key={stage}
              r={node.radius + 5}
              stroke={stageColors[stage]}
              strokeDasharray={`${dashLength} ${circumference - dashLength}`}
              strokeDashoffset={dashOffset}
              strokeWidth="3"
              transform="rotate(-90)"
            />
          )
        })}

        {ConceptIcon && (
          <ConceptIcon
            aria-hidden="true"
            className="concept-node__icon"
            focusable="false"
            height={iconSize}
            strokeWidth={1.6}
            width={iconSize}
            x={-iconSize / 2}
            y={isFocusMode ? isSelected ? -44 : -30 : -25}
          />
        )}
        <text
          className="concept-node__en"
          textAnchor="middle"
          y={isFocusMode ? isSelected ? 3 : relatedLabelLines ? -2 : 5 : 1}
        >
          {relatedLabelLines ? (
            <>
              <tspan x="0">{relatedLabelLines[0]}</tspan>
              <tspan dy="14" x="0">{relatedLabelLines[1]}</tspan>
            </>
          ) : concept.labelEn.toUpperCase()}
        </text>
        <text
          className="concept-node__zh"
          textAnchor="middle"
          y={isFocusMode ? isSelected ? 29 : relatedLabelLines ? 31 : 25 : 17}
        >
          {concept.labelZh}
        </text>
        {isFocusMode && isRelated && (
          <text
            className={`concept-node__stage concept-node__stage--${concept.primaryStage}`}
            textAnchor="middle"
            y={node.radius + 18}
          >
            {concept.primaryStage.toUpperCase()}
          </text>
        )}
      </motion.g>
    </g>
  )
}
