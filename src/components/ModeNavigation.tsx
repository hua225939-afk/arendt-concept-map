import type { ViewMode } from '../types/map.ts'

const modes: Array<{ id: ViewMode; label: string; description: string }> = [
  { id: 'map', label: '地图模式', description: '缩放、拖拽并查看概念关系' },
  { id: 'list', label: '概念列表', description: '按类型核对全部概念' },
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
          {item.label}
        </button>
      ))}
    </nav>
  )
}
