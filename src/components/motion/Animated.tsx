import { type MouseEvent, type ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { easeOutExpo, fadeUp } from '../../lib/motion'

/** Heading whose words rise in one after another. */
export function RevealText({
  text,
  className,
  delay = 0,
  as = 'h1',
}: {
  text: string
  className?: string
  delay?: number
  as?: 'h1' | 'h2' | 'p'
}) {
  const Tag = motion[as]
  const words = text.split(' ')
  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden="true">
          <motion.span
            className="inline-block"
            initial={{ y: '110%', rotate: 4 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{ duration: 0.8, delay: delay + index * 0.07, ease: easeOutExpo }}
          >
            {word}
            {index < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

/** Card that tilts toward the cursor and shows a soft spotlight. */
export function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion()
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(y, [0, 1], [7, -7]), { stiffness: 220, damping: 20 })
  const rotateY = useSpring(useTransform(x, [0, 1], [-7, 7]), { stiffness: 220, damping: 20 })
  const glowX = useTransform(x, (value) => `${value * 100}%`)
  const glowY = useTransform(y, (value) => `${value * 100}%`)
  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${glowX} ${glowY}, rgba(66,168,192,0.14), transparent 70%)`

  function handleMove(event: MouseEvent<HTMLElement>) {
    if (reduceMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left) / rect.width)
    y.set((event.clientY - rect.top) / rect.height)
  }

  function handleLeave() {
    x.set(0.5)
    y.set(0.5)
  }

  return (
    <motion.article
      className={`group relative [transform-style:preserve-3d] ${className ?? ''}`}
      style={reduceMotion ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
      variants={fadeUp}
      whileHover={{ y: -6, boxShadow: '0 26px 50px -22px rgba(28, 86, 104, 0.35)' }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <motion.span
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: spotlight }}
        aria-hidden="true"
      />
      <div className="relative">{children}</div>
    </motion.article>
  )
}
