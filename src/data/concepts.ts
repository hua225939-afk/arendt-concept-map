import type { Concept, StageWeights } from '../types/concept.ts'
import { validateConcepts } from '../utils/validateConcepts.ts'

const pending = ['待核对']

// references/concepts.md 的矩阵是定性关系。此处只为索引页展示进行归一化：
// ● = 3、○ = 2、△ = 1、空白 = 0；这些数值不是理论测量结果。
function normalizedWeights(
  labor: number,
  work: number,
  action: number,
): StageWeights {
  const total = labor + work + action

  return {
    labor: labor / total,
    work: work / total,
    action: action / total,
  }
}

export const concepts: Concept[] = [
  {
    id: 'labor',
    labelEn: 'Labor',
    labelZh: '劳动',
    index: 1,
    kind: 'foundation',
    definition:
      '劳动对应人的生物生命过程，处理无法永久解决的需要，并呈现为“生产—消费—再生产”的循环。',
    primaryStage: 'labor',
    stageWeights: normalizedWeights(3, 0, 0),
    positionShift: {
      realityWeights: normalizedWeights(3, 0, 0),
      normativeWeights: normalizedWeights(3, 1, 1),
      reason: '现实：前政治；受必然性支配，维持生命循环。应然：承认劳动的必要性，同时避免把产能、效率和消费能力变成人的唯一尺度。',
    },
    visualType: 'foundation-node',
    arendtView: [
      '劳动受生命必然性支配，没有一次性完成的终点。',
      '劳动成果通常迅速进入消费，而不是留下持久世界。',
      '劳动维持个体和物种生命；问题在于劳动逻辑扩张为社会的唯一尺度。',
    ],
    designExtension: pending,
    currentPosition: '前政治；受必然性支配，维持生命循环。',
    desiredPosition: '承认劳动的必要性，同时避免把产能、效率和消费能力变成人的唯一尺度。',
    reflection: '这项活动主要是在维持生命循环吗？',
    caseStudy: '待核对',
    visualizationHint: '表现为生产—消费—再生产的循环，而不是线性进度。',
    sources: [
      '《人的境况》第一章第 1 节，书内页 1–3，PDF 页 31–33。',
      '《人的境况》第三章“劳动”，书内页 60–104，PDF 页 90–134。',
    ],
    relations: [],
  },
  {
    id: 'work',
    labelEn: 'Work',
    labelZh: '工作',
    index: 2,
    kind: 'foundation',
    definition: '工作制造一个区别于自然环境、相对持久的人工世界，为不同世代提供共同参照。',
    primaryStage: 'work',
    stageWeights: normalizedWeights(0, 3, 0),
    positionShift: {
      realityWeights: normalizedWeights(0, 3, 0),
      normativeWeights: normalizedWeights(0, 3, 2),
      reason: '现实：为政治提供相对持久的舞台，但本身不等于政治。应然：建造可共同使用和传递的世界，同时防止“有用”成为唯一尺度。',
    },
    visualType: 'foundation-node',
    arendtView: [
      '工作回应世界性，制造器物、建筑、制度、档案与基础设施。',
      '工作具有相对持久性，并以目的—手段结构把构想对象化。',
      '工作能够建造共同世界，也可能把人、自然和政治工具化。',
    ],
    designExtension: pending,
    currentPosition: '为政治提供相对持久的舞台，但本身不等于政治。',
    desiredPosition: '建造可共同使用和传递的世界，同时防止“有用”成为唯一尺度。',
    reflection: '它是否制造了一个相对持久的共同世界？',
    caseStudy: '待核对',
    visualizationHint: '作为承托其他节点的稳定结构，并连接共同世界。',
    sources: [
      '《人的境况》第一章第 1 节，书内页 1–3，PDF 页 31–33。',
      '《人的境况》第四章“工作”，书内页 105–136，PDF 页 135–166。',
    ],
    relations: [
      {
        targetId: 'common-world',
        type: 'stabilizes',
        description: '人造物与制度为共同生活提供稳定性。',
      },
    ],
  },
  {
    id: 'action',
    labelEn: 'Action',
    labelZh: '行动',
    index: 3,
    kind: 'foundation',
    definition:
      '行动是在复数者之间通过言说彼此显现，并在共同世界中开启此前不存在的关系和可能。',
    primaryStage: 'action',
    stageWeights: normalizedWeights(0, 0, 3),
    positionShift: {
      realityWeights: normalizedWeights(1, 2, 3),
      normativeWeights: normalizedWeights(0, 1, 3),
      reason: '现实：政治的核心活动，需要可见、可听、可争论的公共空间。应然：使不同的人以平等者身份言说、彼此显现并共同开始新事物。',
    },
    visualType: 'foundation-node',
    arendtView: [
      '行动以复数性为条件，通过言说揭示行动者是“谁”。',
      '诞生性意味着每个新来者都具有开始新事物的能力。',
      '行动不可预测、不可逆，并进入无法由单个行动者完全控制的关系网络。',
    ],
    designExtension: pending,
    currentPosition: '政治的核心活动，需要可见、可听、可争论的公共空间。',
    desiredPosition: '使不同的人以平等者身份言说、彼此显现并共同开始新事物。',
    reflection: '它是否让不同的人以言说和行动彼此显现，并共同开启新事物？',
    caseStudy: '待核对',
    visualizationHint: '表现为开放的关系网络，避免画成单一行动者控制结果的流程。',
    sources: [
      '《人的境况》第一章第 1 节，书内页 1–3，PDF 页 31–33。',
      '《人的境况》第五章“行动”，书内页 137 起，PDF 页 167 起。',
    ],
    relations: [
      {
        targetId: 'freedom',
        type: 'actualizes',
        description: '自由在共同开始中被经验。',
      },
    ],
  },
  {
    id: 'equality',
    labelEn: 'Equality',
    labelZh: '平等',
    index: 4,
    kind: 'concept',
    definition:
      '平等不是抹平差异的自然同一性，而是让不同的人能够作为彼此的平等者进入共同世界的一种政治关系与持续实践。',
    primaryStage: 'action',
    stageWeights: normalizedWeights(1, 2, 3),
    positionShift: {
      realityWeights: normalizedWeights(2, 2, 1),
      normativeWeights: normalizedWeights(1, 2, 3),
      reason: '现实：制度与平台能够支持平等，但劳动尺度也可能把人变成可替换单位。应然：让差异者获得共同参与、相互显现和质疑规则的位置。',
    },
    visualType: 'concept-node',
    arendtView: [
      '政治共同体通过承认与制度安排，使差异者能够平等出现。',
      '平等与复数性互为条件。',
      '平等意味着冲突者都拥有可被听见、可参与判断和行动的位置。',
    ],
    designExtension: [
      '把平等理解为需要反复练习的活动，而非已经完成的状态。',
      '让设计过程中的权力分配可见、可说明、可质疑和可重新分配。',
      '警惕认识论不平等，不以抽象“普遍用户”覆盖具体权力关系。',
    ],
    currentPosition: '制度与平台能够支持平等，但劳动尺度也可能把人变成可替换单位。',
    desiredPosition: '让差异者获得共同参与、相互显现和质疑规则的位置。',
    reflection: '这个系统让谁说话？谁的知识被当作证据？谁能够质疑规则？',
    caseStudy: '待核对',
    visualizationHint: '让异质节点获得共同连线资格，不用视觉上的“拉平”表现平等。',
    sources: [
      '《黑暗时代的设计》中译本“平等”，书内页 117–123，PDF 页 168–174。',
      'Designing in Dark Times, “Equality,” pp. 110–114。',
      '词条回指：《极权主义的起源》关于现代平等与差异的论述（具体页码待核对）。',
    ],
    relations: [
      {
        targetId: 'action',
        type: 'enables',
        description: '平等让差异者能够共同参与。',
      },
      {
        targetId: 'humanity',
        type: 'cultivates',
        description: '承认差异者的平等位置，为共同人性的实现创造关系条件。',
      },
    ],
  },
  {
    id: 'evil',
    labelEn: 'Evil',
    labelZh: '罪恶',
    index: 5,
    kind: 'concept',
    definition:
      '罪恶不仅表现为恶意者的残暴行为，也可能通过让人变得“多余”的制度和拒绝思考的日常程序扩散。',
    primaryStage: 'action',
    stageWeights: normalizedWeights(1, 1, 3),
    positionShift: {
      realityWeights: normalizedWeights(2, 3, 1),
      normativeWeights: normalizedWeights(1, 1, 3),
      reason: '现实：生存压力与工具理性可能压缩判断空间，使严重伤害成为例行程序。应然：通过公开讨论、判断和共同责任打断不思考的程序。',
    },
    visualType: 'concept-node',
    arendtView: [
      '根本恶摧毁法律人格、道德人格与自发性，使人成为可被任意处置的“多余者”。',
      '平庸的恶指严重罪行可能由陈词滥调、角色服从和停止判断的普通人实施。',
      '行动者位于程序链条之中，并不会使责任消失。',
    ],
    designExtension: [
      '在相互依赖的系统中观察日常选择、基础设施和组织程序如何累积伤害。',
      '设计既可能创造讨论空间，也可能把人对象化为可操控的数据点。',
      '经过思考并承认复数性，同情才可能转化为团结。',
    ],
    currentPosition: '生存压力与工具理性可能压缩判断空间，使严重伤害成为例行程序。',
    desiredPosition: '通过公开讨论、判断和共同责任打断不思考的程序。',
    reflection: '如果没有任何一个人“想作恶”，这个流程仍会稳定地产生伤害吗？',
    caseStudy: '待核对',
    visualizationHint: '表现它对人格、自发性、权利和行动位置的破坏，而不是把它画成孤立的恶人。',
    sources: [
      '《黑暗时代的设计》中译本“罪恶”，书内页 124–134，PDF 页 175–185。',
      'Designing in Dark Times, “Evil,” pp. 115–121。',
      '词条回指：《极权主义的起源》《艾希曼在耶路撒冷》（具体页码待核对）。',
    ],
    relations: [
      {
        targetId: 'human-rights',
        type: 'deprives',
        description: '将人变为多余者并剥夺共同体位置。',
      },
      {
        targetId: 'action',
        type: 'destroys',
        description: '去人格化与不思考会摧毁判断、自发性和开始新事物的能力。',
      },
      {
        targetId: 'humanity',
        type: 'threatens',
        description: '当人被降格为可管理对象，公开关系与共同人性的实现受到威胁。',
      },
    ],
  },
  {
    id: 'fabrication',
    labelEn: 'Fabrication',
    labelZh: '制造',
    index: 6,
    kind: 'concept',
    definition:
      '制造是把预先构想的目的转化为相对持久之物的过程；它属于 Work，但在共同参与和开放结局的条件下可能成为 Action 的支点。',
    primaryStage: 'work',
    stageWeights: normalizedWeights(1, 3, 2),
    positionShift: {
      realityWeights: normalizedWeights(2, 3, 0),
      normativeWeights: normalizedWeights(1, 3, 2),
      reason: '现实：主要属于 Work，也可能退化为重复劳动或成为压迫设施的高效制造过程。应然：让参与者能够改变问题与目的，使共同制造成为公共讨论和行动的支点。',
    },
    visualType: 'concept-node',
    arendtView: [
      '制造有可辨认的开端与终点，并以目的—手段结构组织材料、工具和技能。',
      '制造成果进入人造世界，为共同生活提供稳定性。',
      '制造朝向预设成果，行动的结果则在复数关系中保持开放。',
    ],
    designExtension: [
      '工业社会把完整制造拆成重复劳动，自动化不会自动把人带入自由。',
      '开放源码、创客空间、公共工坊和数字制造可以挑战被动消费。',
      '共同制造只有允许目标被重新协商并产生公共讨论时，才可能从 Work 通向 Action。',
    ],
    currentPosition: '主要属于 Work，也可能退化为重复劳动或成为压迫设施的高效制造过程。',
    desiredPosition: '让参与者能够改变问题与目的，使共同制造成为公共讨论和行动的支点。',
    reflection: '目标由谁预先设定？参与者只是执行方案，还是能够改变问题与目的？',
    caseStudy: '开放源码、创客空间、公共工坊和数字制造；文档未提供具体项目名称与页码。',
    visualizationHint: '放在 Work 与 Action 之间，同时保留通向 Labor 的退化路径。',
    sources: [
      '《黑暗时代的设计》中译本“制造”，书内页 135–143，PDF 页 186–194。',
      'Designing in Dark Times, “Fabrication,” pp. 124–129。',
      '《人的境况》第四章“工作”，书内页 105–136，PDF 页 135–166。',
    ],
    relations: [
      {
        targetId: 'work',
        type: 'mode_of',
        description: '制造是工作维度的典型过程。',
      },
      {
        targetId: 'action',
        type: 'can_support',
        description: '开放、共同的制造可为公共行动搭台。',
      },
      {
        targetId: 'labor',
        type: 'can_regress_to',
        description: '工业化可能把完整制造拆解为受流程支配的重复劳动。',
      },
      {
        targetId: 'freedom',
        type: 'can_support',
        description: '允许参与者重议目标的共同制造，可以支持共同开始的能力。',
      },
    ],
  },
  {
    id: 'freedom',
    labelEn: 'Freedom',
    labelZh: '自由',
    index: 7,
    kind: 'concept',
    definition:
      '自由不是脱离世界、随心所欲或私人选择的无限扩张，而是与他人一起进入公共世界并开始新事物的能力。',
    primaryStage: 'action',
    stageWeights: normalizedWeights(2, 2, 3),
    positionShift: {
      realityWeights: normalizedWeights(2, 2, 1),
      normativeWeights: normalizedWeights(1, 2, 3),
      reason: '现实：脱离必然性和拥有行动舞台只是前提，自由本身在共同参与中出现。应然：增加共同开始和改变规则的真实能力，而不只是增加私人选项。',
    },
    visualType: 'concept-node',
    arendtView: [
      '自由在政治行动中显现，而不只是内心意志或不受干涉的状态。',
      '人作为新来者和开创者，因诞生而具有开始的能力。',
      '自由不是主权，行动者必须与他人共同行动。',
    ],
    designExtension: [
      '设计的“如果……会怎样？”可以为被排除的声音打开行动入口。',
      '负责任的设计承认人已身处社会、技术和生态关系之中。',
      '原型与情境演练的政治潜力在于让不同参与者共同排练新的关系。',
    ],
    currentPosition: '脱离必然性和拥有行动舞台只是前提，自由本身在共同参与中出现。',
    desiredPosition: '增加共同开始和改变规则的真实能力，而不只是增加私人选项。',
    reflection: '这个设计增加的是选项数量，还是共同开始、改变规则的真实能力？',
    caseStudy: '待核对',
    visualizationHint: '由 Action 指向新开端，并与 History 的记忆方向形成张力。',
    sources: [
      '《黑暗时代的设计》中译本“自由”，书内页 144–151，PDF 页 195–202。',
      'Designing in Dark Times, “Freedom,” pp. 130–135。',
      '词条回指：《人的境况》《过去与未来之间》关于自由与政治的论述（具体页码待核对）。',
    ],
    relations: [],
  },
  {
    id: 'history',
    labelEn: 'History',
    labelZh: '历史',
    index: 8,
    kind: 'concept',
    definition:
      '历史不是所有过去事实的堆积，而是通过故事、见证和公共判断，使某些行动与事件的意义得以显现。',
    primaryStage: 'action',
    stageWeights: normalizedWeights(0, 2, 3),
    positionShift: {
      realityWeights: normalizedWeights(0, 3, 1),
      normativeWeights: normalizedWeights(0, 2, 3),
      reason: '现实：Action 产生事件与故事，Work 提供载体；意义仍来自公共叙述与判断。应然：保存证据、责任和具体生命，使新开端不以遗忘为代价。',
    },
    visualType: 'concept-node',
    arendtView: [
      '一个时代的意义会在照亮它的少数事件中显露。',
      '行动本身短暂且结果不可控，故事把行动从消逝中保存下来。',
      '行动者开启故事，却不能完全成为自己故事的作者。',
    ],
    designExtension: [
      '博物馆、档案、纪念空间与图像设计也在选择什么能够进入公共记忆。',
      '设计史应揭示设计如何参与战争、集中营、殖民、剥削以及社会正义。',
      '政治通过设计获得物质形式，设计也承担政治后果。',
    ],
    currentPosition: 'Action 产生事件与故事，Work 提供载体；意义仍来自公共叙述与判断。',
    desiredPosition: '保存证据、责任和具体生命，使新开端不以遗忘为代价。',
    reflection: '谁的行动被保存为历史？谁只作为对象、数据或无名受害者出现？',
    caseStudy: '博物馆、档案与纪念空间；文档未提供具体项目名称与页码。',
    visualizationHint: '连接 Action 与 Work：一侧保存行动意义，一侧依靠持久载体。',
    sources: [
      '《黑暗时代的设计》中译本“历史”，书内页 152–156，PDF 页 203–207。',
      'Designing in Dark Times, “History,” pp. 138–141。',
      '词条回指：《人的境况》关于事件照亮历史时期的论述（具体页码待核对）。',
    ],
    relations: [
      {
        targetId: 'action',
        type: 'preserves_meaning_of',
        description: '历史叙事保存事件的公共意义。',
      },
      {
        targetId: 'freedom',
        type: 'in_tension_with',
        description: '新开端需要回应记忆与责任，而不是以删除过去来冒充创新。',
      },
    ],
  },
  {
    id: 'homo-faber',
    labelEn: 'Homo Faber',
    labelZh: '技艺人',
    index: 9,
    kind: 'concept',
    definition:
      'Homo Faber 是以制作和建造世界为特征的人；其力量在于把构想物质化，其危险在于把一切存在者都变成材料、工具或可提取价值。',
    primaryStage: 'work',
    stageWeights: normalizedWeights(1, 3, 2),
    positionShift: {
      realityWeights: normalizedWeights(2, 3, 0),
      normativeWeights: normalizedWeights(1, 3, 2),
      reason: '现实：主要属于 Work，也可能被流程拆解为可替换劳动力并放大系统性风险。应然：打开技术黑箱，以公民身份讨论制造目的、责任、公共资源和自动化方向。',
    },
    visualType: 'concept-node',
    arendtView: [
      '技艺人是 Work 维度的主体形象，与 Animal Laborans 相区分。',
      '技艺人设定目的、选择手段、加工材料并判断成品。',
      '当目的—手段理性无限扩张，“有用性”本身会陷入无意义。',
    ],
    designExtension: [
      '数字化与自动化把价值提取扩展到人的行为、关系和数据。',
      '技术加速并不保证作品具有共同意义。',
      '后人类、生态网络与公共资源视角属于当代作者的扩展。',
    ],
    currentPosition: '主要属于 Work，也可能被流程拆解为可替换劳动力并放大系统性风险。',
    desiredPosition: '打开技术黑箱，以公民身份讨论制造目的、责任、公共资源和自动化方向。',
    reflection: '我们正在制造什么世界？什么被当作材料？谁承担制造的外部后果？',
    caseStudy: '待核对',
    visualizationHint: '作为 Fabrication 的主体节点，并显示通向劳动化与公民行动的两条可能路径。',
    sources: [
      '《黑暗时代的设计》中译本“技艺人”，书内页 157–161，PDF 页 208–212。',
      'Designing in Dark Times, “Homo Faber,” pp. 142–144。',
      '《人的境况》第四章“工作”，书内页 105–136，PDF 页 135–166。',
    ],
    relations: [
      {
        targetId: 'fabrication',
        type: 'agent_of',
        description: '技艺人以目的—手段方式制造。',
      },
      {
        targetId: 'action',
        type: 'shifts_toward',
        description: '制造者公开讨论目的与责任时，可能由技术角色转向公民行动。',
      },
      {
        targetId: 'evil',
        type: 'risks_corrupting',
        description: '只问能否实现而不判断应否实现，会放大技术与制度伤害。',
      },
    ],
  },
  {
    id: 'human-rights',
    labelEn: 'Human Rights',
    labelZh: '人权',
    index: 10,
    kind: 'concept',
    definition:
      '最根本的人权不是一张脱离共同体即可自动生效的权利清单，而是在世界中拥有一个使意见有意义、使行动有效的位置。',
    primaryStage: 'action',
    stageWeights: normalizedWeights(2, 2, 3),
    positionShift: {
      realityWeights: normalizedWeights(3, 2, 1),
      normativeWeights: normalizedWeights(2, 2, 3),
      reason: '现实：生存与制度保障重要，但只让人活下来而不让其成为行动者仍不充分。应然：使被排除者作为平等成员形成意见、参与判断并采取有效行动。',
    },
    visualType: 'concept-node',
    arendtView: [
      '无国籍者和难民的经验表明，只被称为“人”并不足以保证具体权利。',
      '权利依赖承认人有资格发言、判断和行动的政治共同体。',
      '“拥有权利的权利”是作为共同世界成员出现的资格。',
    ],
    designExtension: [
      '设计可支持安全、财产、劳动条件、文化参与和行动能力。',
      '社会创新应激活当事人的自主性、意见形成和行动能力。',
      '为人权设计包括可达空间、信息可见性、对话机制和社区基础设施。',
    ],
    currentPosition: '生存与制度保障重要，但只让人活下来而不让其成为行动者仍不充分。',
    desiredPosition: '使被排除者作为平等成员形成意见、参与判断并采取有效行动。',
    reflection: '当项目结束后，当事人的意见是否更有分量，行动是否更有效？',
    caseStudy: '待核对',
    visualizationHint: '重点展示一个人是否拥有进入网络、形成意见和产生有效行动的连接。',
    sources: [
      '《黑暗时代的设计》中译本“人权”，书内页 162–168，PDF 页 213–219。',
      'Designing in Dark Times, “Human Rights,” pp. 145–149。',
      '词条回指：《极权主义的起源》关于无国籍者与权利剥夺的论述（具体页码待核对）。',
    ],
    relations: [
      {
        targetId: 'action',
        type: 'secures_position_for',
        description: '权利保障意见有意义、行动有效。',
      },
      {
        targetId: 'equality',
        type: 'enables',
        description: '拥有权利的资格使被排除者能够作为平等成员出现。',
      },
    ],
  },
  {
    id: 'humanity',
    labelEn: 'Humanity',
    labelZh: '人性',
    index: 11,
    kind: 'concept',
    definition:
      '人性不是孤独个体已经拥有的固定本质，而是在对他者开放、共同言说、友谊和公共冒险中不断实现的关系性成就。',
    primaryStage: 'action',
    stageWeights: normalizedWeights(2, 1, 3),
    positionShift: {
      realityWeights: normalizedWeights(2, 2, 1),
      normativeWeights: normalizedWeights(2, 1, 3),
      reason: '现实：共同脆弱性是背景，作品公开仍不足以建立真实关系与共同世界。应然：在差异者的相遇、言说、友谊和共同冒险中持续实现人性。',
    },
    visualType: 'concept-node',
    arendtView: [
      '人性不能在孤立中获得，也不能仅靠把作品交给公众获得。',
      '人通过谈论世界与自身经验，使发生之事变得可共同理解。',
      '跨越既有同一性的友谊更能承担对共同世界的责任。',
    ],
    designExtension: [
      '把人性理解为未完成、动态和持续生成的过程。',
      '设计者应投身与他者的相遇，而不是在安全距离外“替他者设计”。',
      '非人存在的纠缠属于超出阿伦特原始框架的当代延展。',
    ],
    currentPosition: '共同脆弱性是背景，作品公开仍不足以建立真实关系与共同世界。',
    desiredPosition: '在差异者的相遇、言说、友谊和共同冒险中持续实现人性。',
    reflection: '这个关系让人真正相遇，还是只把“他者”转化为可观察、可管理的类别？',
    caseStudy: '待核对',
    visualizationHint: '以友谊、言说和开放连接 Equality 与 Action，避免画成固定的人性本质。',
    sources: [
      '《黑暗时代的设计》中译本“人性”，书内页 169–173，PDF 页 220–224。',
      'Designing in Dark Times, “Humanity,” pp. 150–153。',
      '《黑暗时代的人们》“论黑暗时代的人性：思考莱辛”，书内页 13–15、25。',
    ],
    relations: [
      {
        targetId: 'action',
        type: 'emerges_through',
        description: '人性在公开相遇与共同冒险中形成。',
      },
    ],
  },
  {
    id: 'common-world',
    labelEn: 'Common World',
    labelZh: '共同世界',
    index: 12,
    kind: 'structural',
    definition: '人们共享、从不同位置观看的世界。',
    primaryStage: 'work',
    stageWeights: normalizedWeights(0, 3, 2),
    positionShift: {
      realityWeights: normalizedWeights(0, 3, 1),
      normativeWeights: normalizedWeights(0, 2, 3),
      reason: '现实：可能被私人利益、官方套话、意识形态和不可见操控所遮蔽。应然：成为差异者能够从不同位置观看、描述、判断并承担共同事务的世界。',
    },
    visualType: 'structural-node',
    arendtView: [
      '工作建造相对持久的共同世界，为不同世代提供共同参照。',
      '行动需要共同世界作为可见、可听、可争论的公共舞台。',
    ],
    designExtension: pending,
    currentPosition: '可能被私人利益、官方套话、意识形态和不可见操控所遮蔽。',
    desiredPosition: '成为差异者能够从不同位置观看、描述、判断并承担共同事务的世界。',
    reflection: '设计正在建造一个怎样的共同世界？',
    caseStudy: '待核对',
    visualizationHint: '作为 Work 建造、Action 使用的共享背景结构，而不是普通重点概念。',
    sources: [
      '《人的境况》第一章第 1 节，书内页 1–3，PDF 页 31–33。',
      '《人的境况》第四章“工作”，书内页 105–136，PDF 页 135–166。',
      '《黑暗时代的人们》“作者序”，PDF 页 5–7。',
    ],
    relations: [
      {
        targetId: 'action',
        type: 'enables',
        description: '共同世界为言说、显现与争论提供可持续的公共舞台。',
      },
    ],
  },
  {
    id: 'politics',
    labelEn: 'Politics',
    labelZh: '政治',
    index: 13,
    kind: 'structural',
    definition: '复数的人以平等者身份进入公共领域，通过言说和行动彼此显现并共同开启新事物。',
    primaryStage: 'action',
    stageWeights: normalizedWeights(0, 1, 3),
    positionShift: {
      realityWeights: normalizedWeights(1, 2, 1),
      normativeWeights: normalizedWeights(0, 1, 3),
      reason: '现实：共同世界被遮蔽时，人们彼此不可见，行动会失去共同参照。应然：让不同的人被看见、被听见，并与他人一起开始。',
    },
    visualType: 'structural-node',
    arendtView: [
      'Labor 前政治并受必然性支配。',
      'Work 为政治提供舞台，但本身不等于政治。',
      'Action 是政治的核心活动。',
    ],
    designExtension: [
      '政治通过设计获得物质形式，设计也承担政治后果。',
    ],
    currentPosition: '共同世界被遮蔽时，人们彼此不可见，行动会失去共同参照。',
    desiredPosition: '让不同的人被看见、被听见，并与他人一起开始。',
    reflection: '在这个世界里，谁能被看见、被听见，并与他人一起开始？',
    caseStudy: '待核对',
    visualizationHint: '作为 Action 的结构性区域，并由 Work 提供舞台；不表现为统治或管理中心。',
    sources: [
      '《人的境况》第一章第 1 节，书内页 1–3，PDF 页 31–33。',
      '《人的境况》第五章“行动”，书内页 137 起，PDF 页 167 起。',
      '《黑暗时代的人们》“作者序”，PDF 页 5–7。',
    ],
    relations: [
      {
        targetId: 'action',
        type: 'emerges_through',
        description: '政治在复数者共同言说、判断和开始的行动中实现。',
      },
    ],
  },
]

validateConcepts(concepts)

export const conceptsById = new Map(concepts.map((concept) => [concept.id, concept]))
