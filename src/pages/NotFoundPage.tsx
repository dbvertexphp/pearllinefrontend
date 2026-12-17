import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fadeUp, springSnappy, staggerContainer } from '../lib/motion'

export default function NotFoundPage() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#f6f9fa] px-5">
      <motion.div
        className="pointer-events-none absolute size-120 rounded-full bg-[radial-gradient(circle,rgba(66,168,192,0.14),transparent_70%)]"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      />
      <motion.section
        className="relative max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm"
        variants={staggerContainer(0.1)}
        initial="hidden"
        animate="show"
      >
        <motion.p
          className="font-display text-7xl font-medium text-[#328da5]"
          initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
          animate={{ scale: 1, opacity: 1, rotate: 0, y: [0, -8, 0] }}
          transition={{
            scale: { type: 'spring', stiffness: 260, damping: 12 },
            rotate: { type: 'spring', stiffness: 260, damping: 12 },
            opacity: { duration: 0.3 },
            y: { duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.8 },
          }}
        >
          404
        </motion.p>
        <motion.h1 className="mt-4 text-2xl font-semibold text-slate-800" variants={fadeUp}>
          Page not found
        </motion.h1>
        <motion.p className="mt-2 text-base text-slate-500" variants={fadeUp}>
          The page you’re looking for doesn’t exist.
        </motion.p>
        <motion.div className="mt-7 inline-block" variants={fadeUp} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={springSnappy}>
          <Link
            className="group inline-flex items-center gap-2 rounded-lg bg-[#278ba6] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#20758d]"
            to="/login"
          >
            <ArrowLeft className="size-4.5 transition-transform duration-300 group-hover:-translate-x-1" />
            Return to sign in
          </Link>
        </motion.div>
      </motion.section>
    </main>
  )
}
