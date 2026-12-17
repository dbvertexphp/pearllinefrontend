import type { TargetAndTransition, Transition, Variants } from 'framer-motion'

/** Smooth "expo out" curve used across the app. */
export const easeOutExpo = [0.16, 1, 0.3, 1] as const

export const springSoft: Transition = { type: 'spring', stiffness: 260, damping: 26, mass: 0.9 }
export const springSnappy: Transition = { type: 'spring', stiffness: 420, damping: 30 }
export const springBouncy: Transition = { type: 'spring', stiffness: 320, damping: 14 }

/** Parent that reveals its children one after another. */
export const staggerContainer = (stagger = 0.08, delayChildren = 0.05): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
})

/** Child: fades up with a slight blur clearing. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: easeOutExpo } },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5, ease: 'easeOut' } },
}

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9, y: 12 },
  show: { opacity: 1, scale: 1, y: 0, transition: springSoft },
}

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -18 },
  show: { opacity: 1, x: 0, transition: { duration: 0.45, ease: easeOutExpo } },
}

/** Route-level page transition. */
export const pageTransition: Variants = {
  initial: { opacity: 0, y: 18, filter: 'blur(8px)' },
  enter: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.55, ease: easeOutExpo } },
  exit: { opacity: 0, y: -10, filter: 'blur(6px)', transition: { duration: 0.22, ease: 'easeIn' } },
}

/** Horizontal shake used to signal an error. */
export const shake: TargetAndTransition = {
  x: [0, -10, 10, -7, 7, -3, 3, 0],
  transition: { duration: 0.5, ease: 'easeInOut' },
}
