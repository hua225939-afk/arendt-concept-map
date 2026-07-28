type EnterAtlasButtonProps = {
  onClick: () => void
}

export function EnterAtlasButton({ onClick }: EnterAtlasButtonProps) {
  return (
    <button className="enter-atlas-button" onClick={onClick} type="button">
      <span>进入概念图谱</span>
      <span aria-hidden="true">→</span>
    </button>
  )
}
