import { describe, expect, it } from 'vitest'
import { conceptDetails } from './conceptDetails.ts'

describe('conceptDetails', () => {
  it('migrates all twelve source concepts into the six-section contract', () => {
    expect(Object.keys(conceptDetails)).toHaveLength(12)

    for (const detail of Object.values(conceptDetails)) {
      expect(detail.conceptAnalysis.length).toBeGreaterThanOrEqual(2)
      expect(detail.originalStatement.quote).not.toBe('')
      expect(detail.originalStatement.source).not.toBe('')
      expect(detail.theoreticalPosition.label).not.toBe('')
      expect(detail.theoreticalPosition.reason).not.toBe('')
      expect(detail.argumentLogic.nodes.length).toBeGreaterThanOrEqual(8)
      expect(detail.argumentLogic.nodes.length).toBeLessThanOrEqual(14)
      expect(detail.argumentLogic.edges.length).toBeGreaterThanOrEqual(
        detail.argumentLogic.nodes.length,
      )
      expect(detail.personalReflection.question).not.toBe('')
      expect(detail.personalReflection.nodes.length).toBeGreaterThanOrEqual(8)
      expect(detail.personalReflection.nodes.length).toBeLessThanOrEqual(14)
      expect(detail.personalReflection.edges.length).toBeGreaterThanOrEqual(
        detail.personalReflection.nodes.length,
      )
      expect(detail.personalReflection.conclusion.length).toBeGreaterThan(0)
      expect(detail.caseAnalysis.length).toBeGreaterThanOrEqual(1)

      for (const caseStudy of detail.caseAnalysis) {
        expect(caseStudy.title).not.toBe('')
        expect(caseStudy.summary).not.toBe('')
        expect(caseStudy.correspondence).not.toBe('')
        expect(caseStudy.issue).not.toBe('')
        expect(caseStudy.image.alt).not.toBe('')
        expect(caseStudy.image.caption).not.toBe('')
        expect(caseStudy.image.sourceLabel).not.toBe('')
      }
    }
  })

  it('models both argument sections as readable, multi-level argument maps', () => {
    const topologies = new Set<string>()

    for (const [conceptId, detail] of Object.entries(conceptDetails)) {
      const maps = [
        ['argumentLogic', detail.argumentLogic] as const,
        ['personalReflection', detail.personalReflection] as const,
      ]

      for (const [section, map] of maps) {
        expect(map.layout).toBeDefined()
        topologies.add(map.layout!.topology)
        expect(map.nodes.filter((node) => node.level === 'core')).toHaveLength(1)
        expect(
          map.nodes.filter((node) => node.level === 'primary').length,
        ).toBeGreaterThanOrEqual(3)
        expect(
          map.nodes.filter((node) => node.level === 'secondary').length,
        ).toBeGreaterThanOrEqual(3)
        expect(
          map.nodes.some(
            (node) =>
              node.role === 'tension' || node.role === 'open-question',
          ),
          `${conceptId}.${section} needs a tension or open question`,
        ).toBe(true)
        expect(
          map.nodes.some(
            (node) =>
              node.role === 'conclusion' || node.role === 'open-question',
          ),
        ).toBe(true)
        expect(map.edges.every((edge) => Boolean(edge.label?.trim()))).toBe(true)

        const nodeText = map.nodes
          .map((node) => `${node.title}${node.detail ?? ''}`)
          .join('')
        expect(nodeText.length).toBeGreaterThanOrEqual(
          section === 'argumentLogic' ? 250 : 300,
        )
      }
    }

    expect(topologies.size).toBeGreaterThanOrEqual(5)
  })

  it('retains every starred term supplied by the source document', () => {
    expect(conceptDetails.equality.argumentLogic.footnotes?.[0].term).toContain(
      '元设计',
    )
    expect(
      conceptDetails.fabrication.argumentLogic.footnotes?.[0].term,
    ).toContain('围绕项目的民主')
    expect(conceptDetails.freedom.argumentLogic.footnotes?.[0].term).toContain(
      '伴侣物种',
    )
    expect(
      conceptDetails['homo-faber'].argumentLogic.footnotes?.[0].term,
    ).toContain('人类世')
    expect(
      conceptDetails['human-rights'].argumentLogic.footnotes?.[0].term,
    ).toContain('为社会创新而设计')
  })

  it('keeps the two Human Rights cases separate', () => {
    expect(conceptDetails['human-rights'].caseAnalysis).toHaveLength(2)
    expect(
      conceptDetails['human-rights'].caseAnalysis.map((item) => item.title),
    ).toEqual(['Praça Cantão 贫民区绘画项目', 'Mine Kafon'])
  })

  it('uses only explicitly vetted direct images and keeps fallback metadata', () => {
    const cases = Object.values(conceptDetails).flatMap(
      (detail) => detail.caseAnalysis,
    )
    const directImages = cases.filter((item) => item.image.src)

    expect(directImages).toHaveLength(4)
    for (const caseStudy of cases) {
      expect(caseStudy.image.alt).not.toBe('')
      expect(caseStudy.image.caption).not.toBe('')
      expect(caseStudy.image.sourceLabel).not.toBe('')
    }
  })
})
