import type { Concept, Stage } from '../types/concept.ts'
import { relationSemanticByType } from '../data/relationSemantics.ts'
import type { RelationSemantic } from '../types/map.ts'

const stages: Stage[] = ['labor', 'work', 'action']
const weightTolerance = 0.000001

export function validateConcepts(concepts: readonly Concept[]): void {
  const errors: string[] = []
  const ids = new Set<string>()
  const relationKeys = new Set<string>()
  const usedSemantics = new Set<RelationSemantic>()

  for (const concept of concepts) {
    if (ids.has(concept.id)) {
      errors.push(`概念 id 重复：${concept.id}`)
    }
    ids.add(concept.id)
  }

  for (const concept of concepts) {
    if (!concept.definition.trim()) {
      errors.push(`概念缺少定义：${concept.id}`)
    }
    if (concept.arendtView.length === 0) {
      errors.push(`概念缺少阿伦特论述：${concept.id}`)
    }
    if (concept.designExtension.length === 0) {
      errors.push(`概念缺少设计引申：${concept.id}`)
    }
    if (!concept.currentPosition.trim() || !concept.desiredPosition.trim()) {
      errors.push(`概念缺少现实位置或应然方向：${concept.id}`)
    }
    if (!concept.reflection.trim() || !concept.caseStudy.trim()) {
      errors.push(`概念缺少个人思考或设计案例：${concept.id}`)
    }
    if (concept.sources.length === 0) {
      errors.push(`概念缺少出处：${concept.id}`)
    }

    if (concept.kind === 'meta-foundation') {
      continue
    }

    if (!stages.includes(concept.primaryStage)) {
      errors.push(`primaryStage 非法：${concept.id} -> ${String(concept.primaryStage)}`)
    }

    const weightGroups = [
      ['理论', concept.stageWeights],
      ['现实', concept.positionShift.realityWeights],
      ['应然', concept.positionShift.normativeWeights],
    ] as const

    for (const [groupLabel, weights] of weightGroups) {
      for (const stage of stages) {
        const weight = weights[stage]
        if (!Number.isFinite(weight) || weight < 0 || weight > 1) {
          errors.push(`${groupLabel}阶段权重非法：${concept.id} -> ${stage}: ${weight}`)
        }
      }

      const weightSum = stages.reduce(
        (sum, stage) => sum + weights[stage],
        0,
      )
      if (Math.abs(weightSum - 1) > weightTolerance) {
        errors.push(`${groupLabel}阶段权重之和不为 1：${concept.id} -> ${weightSum}`)
      }
    }

    if (!concept.positionShift.reason.trim()) {
      errors.push(`概念缺少现实到应然的转向原因：${concept.id}`)
    }

  }

  for (const concept of concepts) {
    for (const relation of concept.relations) {
      if (!ids.has(relation.targetId)) {
        errors.push(`关系目标不存在：${concept.id} -> ${relation.targetId}`)
      }
      if (relation.targetId === concept.id) {
        errors.push(`概念不能关联自身：${concept.id}`)
      }
      if (!relation.description.trim()) {
        errors.push(`关系缺少说明：${concept.id} -> ${relation.targetId}`)
      }

      const relationKey = `${concept.id}|${relation.type}|${relation.targetId}`
      if (relationKeys.has(relationKey)) {
        errors.push(`关系重复：${relationKey}`)
      }
      relationKeys.add(relationKey)
      usedSemantics.add(relationSemanticByType[relation.type])
    }
  }

  const requiredSemantics: RelationSemantic[] = [
    'foundation-condition',
    'realization-support',
    'construction-stability',
    'tension-transition',
    'destruction-risk',
  ]
  for (const semantic of requiredSemantics) {
    if (!usedSemantics.has(semantic)) {
      errors.push(`关系语义未覆盖：${semantic}`)
    }
  }

  if (errors.length > 0) {
    throw new Error(`概念数据检查失败：\n${errors.join('\n')}`)
  }
}
