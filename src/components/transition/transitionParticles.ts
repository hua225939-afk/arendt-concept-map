import type { TransitionStage } from './PageTransitionController.tsx'

export type DissolveParticle = {
  delay: number
  distanceX: number
  distanceY: number
  id: string
  offsetX: number
  offsetY: number
  rotate: number
  size: number
  stretch: number
}

const stageSeeds: Record<TransitionStage, number> = {
  labor: 197510,
  work: 190614,
  action: 195805,
}

function seededRandom(seed: number) {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

export function createDissolveParticles(
  stage: TransitionStage,
  count = 20,
): DissolveParticle[] {
  const random = seededRandom(stageSeeds[stage])

  return Array.from({ length: count }, (_, index) => {
    const angle = random() * Math.PI * 2
    const sourceDistance = 8 + random() * 34
    const travelDistance = 14 + random() * 34

    return {
      delay: random() * 0.11,
      distanceX: Math.cos(angle) * travelDistance,
      distanceY: Math.sin(angle) * travelDistance - 10 - random() * 15,
      id: `${stage}-${index}`,
      offsetX: Math.cos(angle) * sourceDistance,
      offsetY: Math.sin(angle) * sourceDistance,
      rotate: (random() - 0.5) * 90,
      size: 1.5 + random() * 3,
      stretch: 0.7 + random() * 2.1,
    }
  })
}
