import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { EnterAtlasButton } from './EnterAtlasButton.tsx'
import { LandingTypography } from './LandingTypography.tsx'
import { ReaderDesignerFigure } from './ReaderDesignerFigure.tsx'
import { VintageColorFields } from './VintageColorFields.tsx'
import '../../styles/landing.css'

type LandingPageProps = {
  onEnter: () => void
}

type ParallaxStyle = CSSProperties & {
  '--landing-x': string
  '--landing-y': string
}

export function LandingPage({ onEnter }: LandingPageProps) {
  const reducedMotion = useReducedMotion()
  const [isLeaving, setIsLeaving] = useState(false)
  const frameRef = useRef<number | null>(null)

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (reducedMotion || frameRef.current !== null) return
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
    if (isLeaving) return
    if (reducedMotion) {
      onEnter()
      return
    }
    setIsLeaving(true)
    window.setTimeout(onEnter, 460)
  }

  const initialStyle: ParallaxStyle = {
    '--landing-x': '0',
    '--landing-y': '0',
  }

  return (
    <main
      className={`landing-page ${isLeaving ? 'landing-page--leaving' : ''}`}
      onPointerMove={handlePointerMove}
      style={initialStyle}
    >
      <div aria-hidden="true" className="landing-page__noise" />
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
        <div aria-hidden="true" className="landing-stage__frame" />
        <VintageColorFields />
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
          transition={{ duration: reducedMotion ? 0 : 0.85, ease: 'easeOut' }}
        >
          <LandingTypography />
        </motion.div>
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: reducedMotion ? 0 : 16 }}
          transition={{
            delay: reducedMotion ? 0 : 0.35,
            duration: reducedMotion ? 0 : 0.8,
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
        <EnterAtlasButton onClick={handleEnter} />
        <p className="landing-footer__folio">H.A. / 1906—1975</p>
      </footer>
    </main>
  )
}
