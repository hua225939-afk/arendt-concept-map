import type { ViewMode } from '../types/map.ts'

const modes: Array<{
  id: ViewMode
  labelEn: string
  labelZh: string
  description: string
}> = [
  {
    id: 'map',
    labelEn: 'CONCEPT MAP',
    labelZh: '概念地图',
    description: '缩放、拖拽并查看概念关系',
  },
  {
    id: 'list',
    labelEn: 'CONCEPT INDEX',
    labelZh: '概念列表',
    description: '按类型核对全部概念',
  },
  {
    id: 'guide',
    labelEn: 'GUIDED READING',
    labelZh: '导读模式',
    description: '沿九个问题理解世界与积极生活',
  },
  {
    id: 'conclusion',
    labelEn: 'EPILOGUE',
    labelZh: '结语',
    description: '看见世界如何被建造、维持与瓦解',
  },
]

type ModeNavigationProps = {
  mode: ViewMode
  onChange: (mode: ViewMode) => void
}

export function ModeNavigation({ mode, onChange }: ModeNavigationProps) {
  return (
    <nav aria-label="浏览模式" className="mode-navigation">
      {modes.map((item) => (
        <button
          aria-current={mode === item.id ? 'page' : undefined}
          className={mode === item.id ? 'is-active' : ''}
          key={item.id}
          onClick={() => onChange(item.id)}
          title={item.description}
          type="button"
        >
          <span>{item.labelEn}</span>
          <small>{item.labelZh}</small>
        </button>
      ))}
    </nav>
  )
}
