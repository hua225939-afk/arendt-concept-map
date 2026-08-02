export type MapLegendDefinition = {
  id: string
  label: string
  titleEn: string
  description: string
  marker: 'foundation' | 'field' | 'concept' | 'structural' | 'reality' | 'normative' | 'weights'
  details?: readonly {
    label: string
    description: string
  }[]
}

export const mapLegendDefinitions: readonly MapLegendDefinition[] = [
  {
    id: 'foundation',
    label: '理论地基',
    titleEn: 'THEORETICAL FOUNDATION',
    description:
      'Labor、Work、Action 是积极生活的三种根本活动。它们不是职业分类或由低到高的发展阶段；一次现实活动可以同时包含三种维度。',
    marker: 'foundation',
  },
  {
    id: 'world-field',
    label: '总体场域',
    titleEn: 'WORLD AS OVERALL FIELD',
    description:
      'World 是由持久之物、公共制度、共同记忆以及人与人之间的言说和行动构成的共同现实。它承托三种活动，但不是理论轴上的第四个阶段，也不是普通气泡节点。',
    marker: 'field',
  },
  {
    id: 'focus-concept',
    label: '重点概念',
    titleEn: 'FOCUS CONCEPT',
    description:
      '八个重点概念把阿伦特原始概念与当代设计延展连接起来。点击地图中的实线圆形节点，可以查看定义、理论分析、案例与概念关系。',
    marker: 'concept',
  },
  {
    id: 'structural-node',
    label: '结构节点',
    titleEn: 'STRUCTURAL NODE',
    description:
      '虚线节点用于组织概念之间的共同背景和政治关系。它们帮助说明概念如何进入共同世界与公共行动，不属于八个重点词条。',
    marker: 'structural',
  },
  {
    id: 'reality-position',
    label: '现实常见位置',
    titleEn: 'CURRENT POSITION',
    description:
      '灰色位置表示一个概念在现实中通常落向哪些 Labor、Work、Action 条件。它是依据文本所作的定性坐标，不是统计测量，也不是价值评分。',
    marker: 'reality',
  },
  {
    id: 'normative-state',
    label: '应然状态',
    titleEn: 'NORMATIVE STATE',
    description:
      '不是对未来的预测，也不是价值等级上的终点，而是依据概念分析提出的规范性方向：说明一个概念相较于现实常见位置，更应朝向哪些 Labor、Work、Action 条件，以及为什么需要这种转向。',
    marker: 'normative',
  },
  {
    id: 'outer-rings',
    label: '外环',
    titleEn: 'OUTER RINGS',
    description:
      '节点外环显示概念与三种活动的定性关联强弱。三种颜色可以同时出现；它们是并行的分析维度，不构成从低到高的等级。',
    marker: 'weights',
    details: [
      { label: 'Labor', description: '维持生命并回应循环出现的必要需求。' },
      { label: 'Work', description: '制造相对持久之物，并建造人工世界。' },
      { label: 'Action', description: '在复数者之间通过言说与行动开启新事物。' },
    ],
  },
]
