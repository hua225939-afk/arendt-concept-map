import { Orbit } from 'lucide-react'
import { motion } from 'motion/react'

export function Hero() {
  return (
    <main className="hero">
      <motion.div
        className="hero__mark"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        aria-hidden="true"
      >
        <Orbit size={28} strokeWidth={1.5} />
      </motion.div>

      <motion.p
        className="hero__eyebrow"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        Hannah Arendt
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.18 }}
      >
        Arendt Concept Atlas
      </motion.h1>

      <motion.p
        className="hero__concepts"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.28 }}
      >
        Labor · Work · Action
      </motion.p>
    </main>
  )
}
