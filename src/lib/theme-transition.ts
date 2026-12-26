import { keysOf } from '@/lib/object'
import { flushSync } from 'react-dom'

const SMOOTH = 'cubic-bezier(0.2, 0, 0, 1)'
const SPRING = 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
const EXPO = 'cubic-bezier(0.19, 1, 0.22, 1)'
const FULL = 'inset(0 0 0 0)'

interface Origin {
  x: number
  y: number
  radius: number
}

interface AnimationLayer {
  keyframes: PropertyIndexedKeyframes
  layer?: 'old' | 'new'
  pace?: number
  easing?: string
}

export type AnimationType =
  | 'none'
  | 'circle-spread'
  | 'wave-ripple'
  | 'swipe-left'
  | 'swipe-right'
  | 'swipe-up'
  | 'swipe-down'
  | 'diag-down-right'
  | 'fade-in-out'
  | 'round-morph'
  | 'shrink-grow'
  | 'flip-x-in'
  | 'split-vertical'

interface ThemeTransitionOptions {
  animationType: AnimationType
  duration: number
}

const ANIMATIONS: Record<AnimationType, (origin: Origin) => AnimationLayer[]> =
  {
    none: () => [],
    'circle-spread': ({ x, y, radius }) => [
      {
        keyframes: {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
      },
    ],
    'wave-ripple': ({ radius }) => [
      {
        keyframes: {
          clipPath: ['circle(0% at 50% 50%)', `circle(${radius}px at 50% 50%)`],
        },
        pace: 1.5,
        easing: SPRING,
      },
    ],
    'swipe-left': () => [
      { keyframes: { clipPath: ['inset(0 0 0 100%)', FULL] }, easing: SMOOTH },
    ],
    'swipe-right': () => [
      { keyframes: { clipPath: ['inset(0 100% 0 0)', FULL] }, easing: SMOOTH },
    ],
    'swipe-up': () => [
      { keyframes: { clipPath: ['inset(100% 0 0 0)', FULL] }, easing: SMOOTH },
    ],
    'swipe-down': () => [
      { keyframes: { clipPath: ['inset(0 0 100% 0)', FULL] }, easing: SMOOTH },
    ],
    'diag-down-right': () => [
      {
        keyframes: {
          clipPath: [
            'polygon(0 0, 0 0, 0 0, 0 0)',
            'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
          ],
        },
        pace: 1.5,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    ],
    'fade-in-out': () => [{ keyframes: { opacity: [0, 1] }, pace: 0.5 }],
    'round-morph': () => [
      {
        keyframes: {
          opacity: [0, 1],
          transform: ['scale(0.8) rotate(5deg)', 'scale(1) rotate(0deg)'],
        },
        pace: 1.2,
        easing: SPRING,
      },
    ],
    'shrink-grow': () => [
      {
        keyframes: { opacity: [0, 1], transform: ['scale(0.9)', 'scale(1)'] },
        pace: 1.2,
        easing: EXPO,
      },
      {
        layer: 'old',
        keyframes: { opacity: [1, 0], transform: ['scale(1)', 'scale(1.05)'] },
        pace: 1.2,
        easing: EXPO,
      },
    ],
    'flip-x-in': () => [
      {
        keyframes: {
          opacity: [0, 1],
          transform: [
            'perspective(1000px) rotateY(90deg)',
            'perspective(1000px) rotateY(0deg)',
          ],
        },
      },
      {
        layer: 'old',
        keyframes: {
          opacity: [1, 0],
          transform: [
            'perspective(1000px) rotateY(0deg)',
            'perspective(1000px) rotateY(-90deg)',
          ],
        },
      },
    ],
    'split-vertical': () => [
      { keyframes: { opacity: [0, 1] }, pace: 0.75, easing: 'ease-in' },
      {
        layer: 'old',
        keyframes: {
          clipPath: [FULL, 'inset(0 40% 0 40%)', 'inset(0 50% 0 50%)'],
          transform: ['scale(1)', 'scale(1.2)', 'scale(1)'],
        },
        pace: 1.5,
        easing: SPRING,
      },
    ],
  }

export const ANIMATION_TYPES = keysOf(ANIMATIONS)

function getOrigin(element: Element): Origin {
  const { left, top, width, height } = element.getBoundingClientRect()
  const x = left + width / 2
  const y = top + height / 2
  return {
    x,
    y,
    radius: Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    ),
  }
}

export async function animateThemeChange(
  element: Element,
  applyChange: () => void,
  { animationType, duration }: ThemeTransitionOptions,
) {
  if (!document.startViewTransition) {
    applyChange()
    return
  }

  const animations = ANIMATIONS[animationType](getOrigin(element))
  try {
    await document.startViewTransition(() => flushSync(applyChange)).ready
  } catch {
    return
  }
  animations.forEach(
    ({ keyframes, layer = 'new', pace = 1, easing = 'ease-in-out' }) => {
      document.documentElement.animate(keyframes, {
        duration: duration * pace,
        easing,
        fill: 'both',
        pseudoElement: `::view-transition-${layer}(root)`,
      })
    },
  )
}
