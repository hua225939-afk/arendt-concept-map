import { describe, expect, it } from 'vitest'
import { mapLegendDefinitions } from './mapLegendDefinitions.ts'

describe('mapLegendDefinitions', () => {
  it('provides an explanation for every visible map legend annotation', () => {
    expect(mapLegendDefinitions.map((definition) => definition.label)).toEqual([
      '理论地基',
      '总体场域',
      '重点概念',
      '结构节点',
      '现实常见位置',
      '应然状态',
      '外环',
    ])
    expect(mapLegendDefinitions.every((definition) => definition.description.length > 0)).toBe(true)
    expect(new Set(mapLegendDefinitions.map((definition) => definition.id)).size).toBe(mapLegendDefinitions.length)
  })

  it('explains all three outer-ring dimensions', () => {
    const outerRings = mapLegendDefinitions.find((definition) => definition.id === 'outer-rings')

    expect(outerRings?.details?.map((detail) => detail.label)).toEqual([
      'Labor',
      'Work',
      'Action',
    ])
  })
})
