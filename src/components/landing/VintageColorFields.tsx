import type { TransitionStage } from '../transition/PageTransitionController.tsx'

type VintageColorFieldsProps = {
  hidden: boolean
  registerAnchor: (
    stage: TransitionStage,
    element: HTMLElement | null,
  ) => void
}

export function VintageColorFields({
  hidden,
  registerAnchor,
}: VintageColorFieldsProps) {
  return (
    <div
      aria-hidden="true"
      className={`vintage-color-fields ${hidden ? 'vintage-color-fields--copied' : ''}`}
    >
      <span
        className="vintage-color-fields__field vintage-color-fields__field--labor"
        ref={(element) => registerAnchor('labor', element)}
      />
      <span
        className="vintage-color-fields__field vintage-color-fields__field--work"
        ref={(element) => registerAnchor('work', element)}
      />
      <span
        className="vintage-color-fields__field vintage-color-fields__field--action"
        ref={(element) => registerAnchor('action', element)}
      />
      <span className="vintage-color-fields__label vintage-color-fields__label--labor">LABOR</span>
      <span className="vintage-color-fields__label vintage-color-fields__label--work">WORK</span>
      <span className="vintage-color-fields__label vintage-color-fields__label--action">ACTION</span>
    </div>
  )
}
