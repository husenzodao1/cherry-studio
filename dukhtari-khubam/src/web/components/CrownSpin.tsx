import { Icon } from './Icon'

/**
 * A plan's crown: a line crown in a soft circle (no 3D) — Premium's in gold, Standard's in the theme's colour.
 * The name is kept from the earlier turning 3D crown, so every place that shows a plan still uses it.
 */
export function CrownSpin({ plan, size = 120 }: { plan: 'standard' | 'premium'; size?: number; still?: boolean }) {
  return (
    <span className={`crown-line is-${plan}`} style={{ width: size, height: size }} aria-hidden="true">
      <Icon name="crown" size={Math.round(size * 0.5)} strokeWidth={size > 80 ? 1.3 : 1.6} />
    </span>
  )
}
