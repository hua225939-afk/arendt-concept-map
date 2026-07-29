import { motion } from 'motion/react'
import { useMemo } from 'react'
import type {
  PageTransitionPhase,
  TransitionGeometry,
  TransitionRect,
  TransitionStage,
} from './PageTransitionController.tsx'
import { createDissolveParticles } from './transitionParticles.ts'

const stages: TransitionStage[] = ['labor', 'work', 'action']

const rotations: Record<TransitionStage, number> = {
  labor: -12,
  work: 7,
  action: 14,
}

function toPosition(rect: TransitionRect) {
  return {
    height: rect.height,
    left: rect.left,
    top: rect.top,
    width: rect.width,
  }
}

type TransitionOverlayProps = {
  geometry: TransitionGeometry | null
  phase: PageTransitionPhase
}

export function TransitionOverlay({
  geometry,
  phase,
}: TransitionOverlayProps) {
  const particlesByStage = useMemo(
    () =>
      Object.fromEntries(
        stages.map((stage) => [stage, createDissolveParticles(stage)]),
      ) as Record<TransitionStage, ReturnType<typeof createDissolveParticles>>,
    [],
  )

  if (
    !geometry ||
    !['moving', 'dissolving', 'revealing'].includes(phase)
  ) {
    return null
  }

  const isMoving = phase === 'moving'
  const world = geometry.world

  return (
    <div aria-hidden="true" className="transition-overlay">
      <motion.div
        animate={{ ...toPosition(world.source), opacity: isMoving ? 0.38 : 0 }}
        className="departing-world-frame"
        initial={{ ...toPosition(world.source), opacity: 1 }}
        transition={
          isMoving
            ? { duration: 0.72, ease: 'easeOut' }
            : { duration: 0.24, ease: 'easeOut' }
        }
      />
      <motion.div
        animate={{
          ...toPosition(world.target),
          opacity:
            phase === 'moving'
              ? 0.055
              : phase === 'dissolving'
                ? 0.09
                : 0,
        }}
        className="migrating-world-word"
        initial={{ ...toPosition(world.target), opacity: 0 }}
        transition={{
          duration: phase === 'revealing' ? 0.44 : 0.7,
          ease: 'easeOut',
        }}
      >
        <strong style={{ fontSize: world.target.height * 0.72 }}>WORLD</strong>
        <span>世界</span>
        <small>THE HUMAN IN-BETWEEN</small>
      </motion.div>
      {stages.map((stage) => {
        const { source, target } = geometry[stage]
        return (
          <motion.div
            animate={
              isMoving
                ? {
                    ...toPosition(target),
                    borderRadius: '50%',
                    opacity: 1,
                    rotate: 0,
                    scale: 1,
                  }
                : {
                    ...toPosition(target),
                    borderRadius: '50%',
                    opacity: 0,
                    rotate: 0,
                    scale: 0.82,
                  }
            }
            className={`migrating-ellipse migrating-ellipse--${stage}`}
            initial={{
              ...toPosition(source),
              borderRadius: '48% 52% 45% 55% / 54% 46% 52% 48%',
              opacity: 1,
              rotate: rotations[stage],
              scale: 1,
            }}
            key={stage}
            transition={
              isMoving
                ? {
                    duration: 0.9,
                    ease: [0.55, 0.02, 0.22, 1],
                  }
                : {
                    duration: 0.22,
                    ease: 'easeOut',
                  }
            }
          />
        )
      })}

      {(phase === 'dissolving' || phase === 'revealing') &&
        stages.flatMap((stage) => {
          const target = geometry[stage].target
          const centerX = target.left + target.width / 2
          const centerY = target.top + target.height / 2

          return particlesByStage[stage].map((particle) => (
            <motion.span
              animate={{
                opacity: 0,
                rotate: particle.rotate,
                scale: 0.35,
                x: particle.distanceX,
                y: particle.distanceY,
              }}
              className={`dissolve-particle dissolve-particle--${stage}`}
              initial={{ opacity: 0.62, rotate: 0, scale: 1, x: 0, y: 0 }}
              key={particle.id}
              style={{
                height: particle.size,
                left: centerX + particle.offsetX,
                top: centerY + particle.offsetY,
                width: particle.size * particle.stretch,
              }}
              transition={{
                delay: particle.delay,
                duration: 0.5,
                ease: 'easeOut',
              }}
            />
          ))
        })}
    </div>
  )
}
