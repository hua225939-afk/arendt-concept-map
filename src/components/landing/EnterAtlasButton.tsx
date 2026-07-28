type EnterAtlasButtonProps = {
  disabled?: boolean
  onClick: () => void
}

export function EnterAtlasButton({
  disabled = false,
  onClick,
}: EnterAtlasButtonProps) {
  return (
    <button
      aria-disabled={disabled}
      className="enter-atlas-button"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <span>进入概念图谱</span>
      <span aria-hidden="true">→</span>
    </button>
  )
}
