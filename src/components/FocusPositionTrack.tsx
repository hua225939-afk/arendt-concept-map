import { useEffect, useState } from 'react'
import type { NodeConcept, Stage, StageWeights } from '../types/concept.ts'

const stages: Stage[] = ['labor', 'work', 'action']

const stageLabels: Record<Stage, string> = {
  labor: 'LABOR',
  work: 'WORK',
  action: 'ACTION',
}

function getVisibleStages(concept: NodeConcept): Stage[] {
  return stages.filter(
    (stage) =>
      concept.stageWeights[stage] > 0 ||
      concept.primaryStage === stage ||
      concept.positionShift.realityWeights[stage] > 0 ||
      concept.positionShift.normativeWeights[stage] > 0,
  )
}

function getStageIndexPosition(stage: Stage, visibleStages: readonly Stage[]): number {
  if (visibleStages.length <= 1) return 50
  return (visibleStages.indexOf(stage) / (visibleStages.length - 1)) * 100
}

function getWeightedPosition(
  weights: StageWeights,
  visibleStages: readonly Stage[],
): number {
  if (visibleStages.length <= 1) return 50
  const visibleTotal = visibleStages.reduce(
    (sum, stage) => sum + weights[stage],
    0,
  )
  if (visibleTotal === 0) return 50

  return visibleStages.reduce(
    (sum, stage) =>
      sum +
      (weights[stage] / visibleTotal) *
        getStageIndexPosition(stage, visibleStages),
    0,
  )
}

type FocusPositionTrackProps = {
  concept: NodeConcept
  onClose: () => void
}

export function FocusPositionTrack({
  concept,
  onClose,
}: FocusPositionTrackProps) {
  const [isTrajectoryHovered, setIsTrajectoryHovered] = useState(false)
  const visibleStages = getVisibleStages(concept)
  const currentX = getWeightedPosition(
    concept.positionShift.realityWeights,
    visibleStages,
  )
  const theoryX = getWeightedPosition(concept.stageWeights, visibleStages)
  const normativeX = getWeightedPosition(
    concept.positionShift.normativeWeights,
    visibleStages,
  )
  const positionsMatch = stages.every(
    (stage) =>
      Math.abs(
        concept.positionShift.realityWeights[stage] -
          concept.positionShift.normativeWeights[stage],
      ) < 0.001,
  )

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (document.querySelector('.argument-map.is-expanded')) return
      event.preventDefault()
      event.stopImmediatePropagation()
      onClose()
    }

    window.addEventListener('keydown', handleEscape, true)
    return () => window.removeEventListener('keydown', handleEscape, true)
  }, [onClose])

  return (
    <section
      aria-label={`${concept.labelEn} positions: current, theoretical, and normative`}
      className="focus-position-track glass-surface"
      onPointerCancel={() => setIsTrajectoryHovered(false)}
      onPointerLeave={() => setIsTrajectoryHovered(false)}
    >
      <div className="focus-position-track__heading">
        <div>
          <strong>POSITION TRAJECTORY</strong>
          <span>位置轨迹</span>
        </div>
        <button
          aria-label="关闭位置轨迹"
          className="focus-position-track__close"
          onClick={onClose}
          type="button"
        >
          ×
        </button>
      </div>
      <div className="focus-position-track__body">
        <div className="focus-position-track__row-labels">
          <span><b>CURRENT POSITION</b><small>现实位置</small></span>
          <span><b>THEORETICAL POSITION</b><small>主要理论位置</small></span>
          <span><b>NORMATIVE DIRECTION</b><small>应然方向</small></span>
        </div>
        <div className="focus-position-track__plot">
          <div className="focus-position-track__stages" aria-hidden="true">
            {visibleStages.map((stage) => (
              <span
                className={`is-${stage}`}
                key={stage}
                style={{ left: `${getStageIndexPosition(stage, visibleStages)}%` }}
              >
                {stageLabels[stage]}
              </span>
            ))}
          </div>
          <svg
            aria-hidden="true"
            className="focus-position-track__arrow"
            preserveAspectRatio="none"
            viewBox="0 0 100 72"
          >
            <defs>
              <marker
                id="focus-track-arrow"
                markerHeight="6"
                markerWidth="6"
                orient="auto"
                refX="5"
                refY="3"
                viewBox="0 0 6 6"
              >
                <path d="M0 0L6 3L0 6Z" />
              </marker>
            </defs>
            {!positionsMatch && (
              <line
                markerEnd="url(#focus-track-arrow)"
                x1={currentX}
                x2={normativeX}
                y1="12"
                y2="60"
              />
            )}
          </svg>
          <i
            aria-hidden="true"
            className="focus-position-track__marker focus-position-track__marker--current"
            style={{ left: `${currentX}%` }}
          />
          <i
            aria-hidden="true"
            className="focus-position-track__marker focus-position-track__marker--theory"
            style={{ left: `${theoryX}%` }}
          />
          <i
            aria-hidden="true"
            className={[
              'focus-position-track__marker',
              'focus-position-track__marker--normative',
              positionsMatch ? 'is-merged' : '',
            ].filter(Boolean).join(' ')}
            style={{ left: `${normativeX}%` }}
          />
          <button
            aria-describedby={isTrajectoryHovered ? 'focus-trajectory-tooltip' : undefined}
            aria-label="Inspect current position and normative direction"
            className="focus-position-track__hit"
            onBlur={() => setIsTrajectoryHovered(false)}
            onFocus={() => setIsTrajectoryHovered(true)}
            onPointerCancel={() => setIsTrajectoryHovered(false)}
            onPointerEnter={() => setIsTrajectoryHovered(true)}
            onPointerLeave={() => setIsTrajectoryHovered(false)}
            type="button"
          />
          {isTrajectoryHovered && (
            <div
              className="focus-position-track__tooltip"
              id="focus-trajectory-tooltip"
              role="tooltip"
            >
              <p><strong>CURRENT</strong> {concept.currentPosition}</p>
              <p><strong>WHY SHIFT</strong> {concept.positionShift.reason}</p>
              <p><strong>DIRECTION</strong> {concept.desiredPosition}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
