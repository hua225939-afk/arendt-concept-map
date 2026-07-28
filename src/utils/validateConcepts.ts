import type { Concept, Stage } from '../types/concept.ts'

const stages: Stage[] = ['labor', 'work', 'action']
const weightTolerance = 0.000001

export function validateConcepts(concepts: readonly Concept[]): void {
  const errors: string[] = []
  const ids = new Set<string>()
  const relationKeys = new Set<string>()

  for (const concept of concepts) {
    if (ids.has(concept.id)) {
      errors.push(`概念 id 重复：${concept.id}`)
    }
    ids.add(concept.id)
  }

  for (const concept of concepts) {
    if (!stages.includes(concept.primaryStage)) {
      errors.push(`primaryStage 非法：${concept.id} -> ${String(concept.primaryStage)}`)
    }

    const weightSum = stages.reduce(
      (sum, stage) => sum + concept.stageWeights[stage],
      0,
    )
    if (Math.abs(weightSum - 1) > weightTolerance) {
      errors.push(`阶段权重之和不为 1：${concept.id} -> ${weightSum}`)
    }

    if (concept.kind === 'concept') {
      if (!concept.definition.trim()) {
        errors.push(`正式概念缺少定义：${concept.id}`)
      }
      if (concept.sources.length === 0) {
        errors.push(`正式概念缺少出处：${concept.id}`)
      }
    }

    for (const relation of concept.relations) {
      if (!ids.has(relation.targetId)) {
        errors.push(`关系目标不存在：${concept.id} -> ${relation.targetId}`)
      }

      const relationKey = `${concept.id}|${relation.type}|${relation.targetId}`
      if (relationKeys.has(relationKey)) {
        errors.push(`关系重复：${relationKey}`)
      }
      relationKeys.add(relationKey)
    }
  }

  if (errors.length > 0) {
    throw new Error(`概念数据检查失败：\n${errors.join('\n')}`)
  }
}
