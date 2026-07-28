import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type {
  TransitionElement,
  PageTransitionPhase,
} from '../transition/PageTransitionController.tsx'
import { EnterAtlasButton } from './EnterAtlasButton.tsx'
import { LandingTypography } from './LandingTypography.tsx'
import { ReaderDesignerFigure } from './ReaderDesignerFigure.tsx'
import { VintageColorFields } from './VintageColorFields.tsx'
import '../../styles/landing.css'

type LandingPageProps = {
  phase: PageTransitionPhase
  registerSourceAnchor: (
    stage: TransitionElement,
    element: Element | null,
  ) => void
  onEnter: () => void
}

type ParallaxStyle = CSSProperties & {
  '--landing-x': string
  '--landing-y': string
}

const forwardPhases: PageTransitionPhase[] = [
  'preparing',
  'moving',
  'dissolving',
  'revealing',
]

export function LandingPage({
  onEnter,
  phase,
  registerSourceAnchor,
}: LandingPageProps) {
  const reducedMotion = useReducedMotion()
  const frameRef = useRef<number | null>(null)
  const isForwardTransition = forwardPhases.includes(phase)
  const fieldsAreCopied = ['moving', 'dissolving', 'revealing'].includes(phase)

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (reducedMotion || isForwardTransition || frameRef.current !== null) {
      return
    }
    const { clientX, clientY, currentTarget } = event
    const bounds = currentTarget.getBoundingClientRect()
    const x = ((clientX - bounds.left) / bounds.width - 0.5) * 2
    const y = ((clientY - bounds.top) / bounds.height - 0.5) * 2
    frameRef.current = window.requestAnimationFrame(() => {
      currentTarget.style.setProperty('--landing-x', x.toFixed(3))
      currentTarget.style.setProperty('--landing-y', y.toFixed(3))
      frameRef.current = null
    })
  }

  function handleEnter() {
    if (!isForwardTransition) onEnter()
  }

  const initialStyle: ParallaxStyle = {
    '--landing-x': '0',
    '--landing-y': '0',
  }

  return (
    <main
      className={[
        'landing-page',
        isForwardTransition ? 'landing-page--forward-transition' : '',
        phase === 'returning' ? 'landing-page--returning' : '',
      ].filter(Boolean).join(' ')}
      onPointerMove={handlePointerMove}
      style={initialStyle}
    >
      <header className="landing-masthead">
        <div>
          <span>ARENDT CONCEPT ATLAS</span>
          <strong>ARCHIVE No. 01</strong>
        </div>
        <a href="#landing-note">ABOUT / 关于</a>
      </header>

      <div aria-hidden="true" className="landing-side-index landing-side-index--left">
        THINKING · MAKING · ACTING
      </div>
      <div aria-hidden="true" className="landing-side-index landing-side-index--right">
        LABOR · WORK · ACTION
      </div>

      <section className="landing-stage">
        <div
          aria-hidden="true"
          className={[
            'landing-stage__frame',
            fieldsAreCopied ? 'landing-stage__frame--copied' : '',
          ].filter(Boolean).join(' ')}
          ref={(element) => registerSourceAnchor('world', element)}
        />
        <VintageColorFields
          registerAnchor={registerSourceAnchor}
          hidden={fieldsAreCopied}
        />
        <motion.div
          className="landing-stage__typography"
          animate={
            isForwardTransition
              ? { filter: 'blur(2px)', opacity: 0, y: -5 }
              : { filter: 'blur(0px)', opacity: 1, y: 0 }
          }
          initial={
            phase === 'returning'
              ? false
              : { opacity: 0, y: reducedMotion ? 0 : 12 }
          }
          transition={{
            duration: isForwardTransition
              ? reducedMotion ? 0 : 0.28
              : reducedMotion ? 0 : 0.85,
            ease: 'easeOut',
          }}
        >
          <LandingTypography />
        </motion.div>
        <motion.div
          className="landing-stage__figure"
          animate={
            isForwardTransition
              ? { filter: 'blur(2px)', opacity: 0, y: -5 }
              : { filter: 'blur(0px)', opacity: 1, y: 0 }
          }
          initial={
            phase === 'returning'
              ? false
              : { opacity: 0, y: reducedMotion ? 0 : 16 }
          }
          transition={{
            delay:
              isForwardTransition || reducedMotion
                ? 0
                : 0.35,
            duration: isForwardTransition
              ? reducedMotion ? 0 : 0.28
              : reducedMotion ? 0 : 0.8,
            ease: 'easeOut',
          }}
        >
          <ReaderDesignerFigure />
        </motion.div>
      </section>

      <footer className="landing-footer">
        <p id="landing-note" tabIndex={-1}>
          阅读、思考与设计的公共档案
          <span>PUBLIC LIGHTS IN DARK TIMES</span>
        </p>
        <EnterAtlasButton
          disabled={isForwardTransition}
          onClick={handleEnter}
        />
        <p className="landing-footer__folio">H.A. / 1906—1975</p>
      </footer>
    </main>
  )
}
