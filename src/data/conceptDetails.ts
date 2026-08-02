import detailSource from '../../references/arendt-concept-bubbles-v2.md?raw'
import { expandedArgumentMaps } from './argumentMaps.ts'
import type {
  ConceptDetailV2,
  DetailTone,
  MindMapEdge,
  MindMapNode,
  RichText,
  StageWeights,
} from '../types/concept.ts'

const conceptIds = [
  'world',
  'labor',
  'work',
  'action',
  'equality',
  'evil',
  'fabrication',
  'freedom',
  'history',
  'homo-faber',
  'human-rights',
  'humanity',
] as const

type DetailConceptId = (typeof conceptIds)[number]

const headingIdByEnglishLabel: Record<string, DetailConceptId> = {
  World: 'world',
  Labor: 'labor',
  Work: 'work',
  Action: 'action',
  Equality: 'equality',
  Evil: 'evil',
  Fabrication: 'fabrication',
  Freedom: 'freedom',
  History: 'history',
  'Homo Faber': 'homo-faber',
  'Human Rights': 'human-rights',
  Humanity: 'humanity',
}

const toneByKeyword: Record<string, DetailTone> = {
  必然性: 'labor',
  循环: 'labor',
  消耗: 'labor',
  生命维持: 'labor',
  制造: 'work',
  持久性: 'work',
  人工世界: 'work',
  工具: 'work',
  复数性: 'action',
  言说: 'action',
  新开端: 'action',
  公共行动: 'action',
  工具化: 'risk',
  排除: 'risk',
  责任分散: 'risk',
  世界丧失: 'risk',
}

const vettedImageBySourcePage: Record<string, string> = {
  'https://www.gao.gov/products/gao-19-368t':
    'https://www.gao.gov/assets/extracts/b66266103629f41ee3cd0e165650c394/rId17_image5.png',
  'https://jeroenkoolhaas.com/2010-PRACA-CANTAO':
    'https://freight.cargo.site/t/original/i/ad7bfaf9b795b2c19f8ce66237cce9866b763dd9937b411cbd636b3a3b0a05fa/04-Favela-Painting-Praa-Canto.jpg',
  'https://minekafon.org/':
    'https://minekafon.org/wp-content/uploads/2020/01/Homepage-pic-noise-reducted.jpg',
  'https://ourauckland.aucklandcouncil.govt.nz/news/2024/07/repair-and-share-cafe-wmif/':
    'https://ourauckland.aucklandcouncil.govt.nz/media/mkypthoa/repaircafe-alot-oa.jpg?v=1dad90400df1f10&width=1020',
}

function linesOf(block: string): string[] {
  return block.replace(/\r/g, '').split('\n')
}

function cleanInline(value: string): string {
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .trim()
}

function richText(value: string): RichText {
  const parts = value.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)
  return parts.map((part) => {
    const highlighted = part.match(/^\*\*([^*]+)\*\*$/)
    const text = highlighted?.[1] ?? part
    if (!highlighted) return { text }

    const tone =
      Object.entries(toneByKeyword).find(([keyword]) =>
        text.includes(keyword),
      )?.[1] ?? 'new'
    return { text, tone }
  })
}

function paragraphs(block: string): RichText[] {
  return block
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(
      (paragraph) =>
        paragraph &&
        !paragraph.startsWith('```') &&
        !paragraph.startsWith('**关键词**'),
    )
    .map((paragraph) => richText(paragraph.replace(/\n/g, ' ')))
}

function section(block: string, sectionNumber: number): string {
  const matcher = new RegExp(
    `^## \\d+\\.${sectionNumber} [^\\n]+\\n([\\s\\S]*?)(?=^## \\d+\\.|^# \\d+\\.|(?![\\s\\S]))`,
    'm',
  )
  return block.match(matcher)?.[1]?.trim() ?? ''
}

function parseWeights(value: string): StageWeights {
  const read = (label: 'Labor' | 'Work' | 'Action') => {
    const match = value.match(new RegExp(`${label}\\s+\`?([\\d.]+)\`?`, 'i'))
    return Number(match?.[1] ?? 0)
  }
  return {
    labor: read('Labor'),
    work: read('Work'),
    action: read('Action'),
  }
}

function parseQuote(block: string): ConceptDetailV2['originalStatement'] {
  const lines = linesOf(block).filter((line) => line.trim())
  const quote = cleanInline(
    lines
      .filter((line) => line.startsWith('>'))
      .map((line) => line.replace(/^>\s?/, ''))
      .join(' '),
  )
  const bodyLines = lines.filter((line) => !line.startsWith('>'))
  const sourceIndex = bodyLines.findIndex((line) => line.trim().startsWith('——'))
  const translation =
    sourceIndex > 0
      ? cleanInline(bodyLines.slice(0, sourceIndex).join(' '))
      : undefined
  const source = cleanInline(
    (sourceIndex >= 0 ? bodyLines.slice(sourceIndex) : bodyLines).join(' '),
  ).replace(/^——/, '')

  return { quote, translation, source }
}

function parsePosition(
  block: string,
): ConceptDetailV2['theoreticalPosition'] {
  const lines = linesOf(block)
  const field = (label: string) =>
    cleanInline(
      lines.find((line) => line.includes(`**${label}**`))?.split('：').slice(1).join('：') ??
        '',
    )

  return {
    label: field('位置'),
    weights: parseWeights(
      lines.find((line) => line.includes('权重**')) ?? '',
    ),
    reason: field('依据'),
  }
}

function nodeTone(text: string): DetailTone {
  const matched = Object.entries(toneByKeyword).find(([keyword]) =>
    text.includes(keyword),
  )
  if (matched) return matched[1]
  if (text.includes('*')) return 'new'
  return 'neutral'
}

function parseMindMap(mermaid: string): {
  nodes: MindMapNode[]
  edges: MindMapEdge[]
} {
  const nodes = new Map<string, MindMapNode>()
  const edges: MindMapEdge[] = []

  for (const line of linesOf(mermaid)) {
    const nodePattern = /\b([A-Z])(?:\["([^"]+)"\]|\{"([^"]+)"\})/g
    for (const match of line.matchAll(nodePattern)) {
      const raw = cleanInline(match[2] ?? match[3] ?? '')
      const [title, ...detail] = raw.split('\n')
      nodes.set(match[1], {
        id: match[1],
        title,
        detail: detail.join(' '),
        tone: nodeTone(raw),
        emphasis: Boolean(match[3]),
      })
    }

    const edgeMatch = line.match(
      /^\s*([A-Z])(?:\["[^"]+"\]|\{"[^"]+"\})?\s*(?:-->|-\.->)\s*(?:\|"([^"]+)"\|\s*)?([A-Z])/,
    )
    if (edgeMatch) {
      edges.push({
        from: edgeMatch[1],
        to: edgeMatch[3],
        label: edgeMatch[2],
        tone: edgeMatch[2] ? nodeTone(edgeMatch[2]) : undefined,
      })
    }
  }

  return { nodes: [...nodes.values()], edges }
}

function mermaidFrom(block: string): string {
  return block.match(/```mermaid\s*([\s\S]*?)```/)?.[1] ?? ''
}

function parseKeywords(block: string) {
  const line = linesOf(block).find((item) => item.startsWith('**关键词**'))
  if (!line) return []
  return line
    .split('：')
    .slice(1)
    .join('：')
    .split('、')
    .map(cleanInline)
    .filter(Boolean)
    .map((text) => ({ text, tone: nodeTone(text) }))
}

function parseFootnotes(block: string) {
  return linesOf(block).flatMap((line) => {
    const match = line.match(/^`\* ([^`]+)`：(.+)$/)
    if (!match) return []
    return [{ term: `${match[1]}*`, definition: cleanInline(match[2]) }]
  })
}

function parseReflection(
  block: string,
): ConceptDetailV2['personalReflection'] {
  const question =
    cleanInline(block.match(/^\*\*追问：(.+?)\*\*$/m)?.[1] ?? '')
  const map = parseMindMap(mermaidFrom(block))
  const afterDiagram = block.split(/```mermaid[\s\S]*?```/)[1] ?? ''
  const conclusionBlock = afterDiagram
    .split(/\n\s*\n/)
    .map((item) => item.trim())
    .find((item) => item && !item.startsWith('**关键词**'))

  return {
    question,
    ...map,
    conclusion: richText(conclusionBlock ?? ''),
  }
}

function parseMarkdownLink(value: string): {
  label: string
  url?: string
} {
  const match = value.match(/\[([^\]]+)\]\(([^)]+)\)/)
  return match
    ? { label: match[1], url: match[2] }
    : { label: cleanInline(value) }
}

function caseFromLines(
  title: string,
  lines: string[],
): ConceptDetailV2['caseAnalysis'][number] {
  const valueFor = (labels: string[]) => {
    const line = lines.find((item) =>
      labels.some((label) => item.includes(`**${label}**`)),
    )
    return line?.split('：').slice(1).join('：').trim() ?? ''
  }
  const sourceValue = valueFor(['配图来源页'])
  const suggestion = valueFor(['配图建议'])
  const source = parseMarkdownLink(sourceValue || suggestion)
  const caption = valueFor(['图片说明']) || suggestion
  const sourcePage = source.url
  const hasExternalSource = Boolean(sourcePage)

  return {
    title: cleanInline(title),
    summary: cleanInline(valueFor(['案例概括'])),
    correspondence: cleanInline(valueFor(['概念分析'])),
    issue: cleanInline(valueFor(['设计判断'])),
    image: {
      src: sourcePage ? vettedImageBySourcePage[sourcePage] : undefined,
      alt: caption || `${cleanInline(title)}案例示意图`,
      caption:
        caption ||
        '原稿未指定可直接使用的图片；保留文字内容与来源占位。',
      sourceLabel:
        (hasExternalSource ? source.label : undefined) ||
        '项目替换稿配图建议（自绘示意，未使用外部图片）',
      sourcePage,
    },
  }
}

function parseCases(block: string): ConceptDetailV2['caseAnalysis'] {
  const subcases = [...block.matchAll(/^### 案例 [^：]+：(.+)$/gm)]
  if (subcases.length) {
    return subcases.map((match, index) => {
      const start = (match.index ?? 0) + match[0].length
      const end = subcases[index + 1]?.index ?? block.length
      return caseFromLines(match[1], linesOf(block.slice(start, end)))
    })
  }

  const title = block.match(/^\*\*案例：(.+?)\*\*$/m)?.[1] ?? '案例'
  return [caseFromLines(title, linesOf(block))]
}

function parseConceptBlock(block: string): ConceptDetailV2 {
  const logicBlock = section(block, 4)
  const logicMap = parseMindMap(mermaidFrom(logicBlock))
  const originalStatement = parseQuote(section(block, 2))
  const caseAnalysis = parseCases(section(block, 6))

  return {
    conceptAnalysis: paragraphs(section(block, 1)),
    originalStatement,
    theoreticalPosition: parsePosition(section(block, 3)),
    argumentLogic: {
      ...logicMap,
      keywords: parseKeywords(logicBlock),
      footnotes: parseFootnotes(logicBlock),
    },
    personalReflection: parseReflection(section(block, 5)),
    caseAnalysis,
    sources: [
      originalStatement.source,
      ...caseAnalysis.map((item) =>
        item.image.sourcePage
          ? `${item.image.sourceLabel}：${item.image.sourcePage}`
          : item.image.sourceLabel,
      ),
    ],
  }
}

function buildConceptDetails(): Record<DetailConceptId, ConceptDetailV2> {
  const entries = new Map<DetailConceptId, ConceptDetailV2>()
  const conceptHeadings = [...detailSource.matchAll(/^# \d+\. ([^｜\n]+)｜[^\n]+$/gm)]

  for (const [index, heading] of conceptHeadings.entries()) {
    const id = headingIdByEnglishLabel[heading[1].trim()]
    if (!id) continue
    const start = (heading.index ?? 0) + heading[0].length
    const end = conceptHeadings[index + 1]?.index ?? detailSource.length
    const detail = parseConceptBlock(detailSource.slice(start, end))
    const expandedMaps = expandedArgumentMaps[id]

    if (expandedMaps) {
      detail.argumentLogic = {
        ...detail.argumentLogic,
        ...expandedMaps.logic,
      }
      detail.personalReflection = {
        ...detail.personalReflection,
        ...expandedMaps.reflection,
      }
    }

    entries.set(id, detail)
  }

  const missing = conceptIds.filter((id) => !entries.has(id))
  if (missing.length) {
    throw new Error(`Missing v2 concept details: ${missing.join(', ')}`)
  }

  return Object.fromEntries(entries) as Record<
    DetailConceptId,
    ConceptDetailV2
  >
}

export const conceptDetails = buildConceptDetails()
