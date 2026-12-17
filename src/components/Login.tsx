import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { easeOutExpo, fadeUp, shake, springSnappy, staggerContainer } from '../lib/motion'
import { Navigate, useNavigate } from 'react-router-dom'
import { adminLogin } from '../lib/api'
import { isAdminAuthenticated } from '../route/auth'

function ToothIllustration() {
  return (
    <svg
      className="relative z-10 w-48.75 drop-shadow-[0_18px_22px_rgba(49,143,166,0.12)] max-[680px]:w-36.25"
      viewBox="0 0 240 260"
      fill="none"
      role="img"
      aria-label="Illustration of a healthy tooth"
    >
      <motion.path
        d="M66.8 33.2c-24.3 0-42.8 19.2-42.8 48.4 0 24.7 12.2 43.1 18.5 68.3 6.5 26.1 9.1 75.1 28.7 75.1 15.9 0 18.8-39 29.8-39s13.9 39 29.8 39c19.6 0 22.2-49 28.7-75.1 6.3-25.2 18.5-43.6 18.5-68.3 0-29.2-18.5-48.4-42.8-48.4-19.2 0-26.9 10.1-44.2 10.1S86 33.2 66.8 33.2Z"
        fill="white"
        stroke="#46AFCB"
        strokeWidth="5"
        initial={{ pathLength: 0, fillOpacity: 0 }}
        animate={{ pathLength: 1, fillOpacity: 1 }}
        transition={{ pathLength: { duration: 1.6, ease: 'easeInOut', delay: 0.4 }, fillOpacity: { duration: 0.6, delay: 1.4 } }}
      />
      <motion.path
        d="M77 72c11-10 23-10 35 0M128 72c11-10 23-10 35 0"
        stroke="#A8DDE8"
        strokeWidth="5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 1.5, ease: 'easeOut' }}
      />
      <motion.path
        d="M94 111c16 17 36 17 52 0"
        stroke="#2B9DBD"
        strokeWidth="6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 1.9, ease: 'easeOut' }}
      />
      <motion.circle
        cx="31"
        cy="47"
        r="8"
        fill="#F2C878"
        animate={{ scale: [1, 1.35, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '31px', originY: '47px' }}
      />
      <motion.circle
        cx="208"
        cy="112"
        r="5"
        fill="#A8DDE8"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      />
      <motion.path
        d="M194 42v19m-9-9h19"
        stroke="#77C7D9"
        strokeWidth="4"
        strokeLinecap="round"
        animate={{ rotate: [0, 90, 180], scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '194px', originY: '52px' }}
      />
    </svg>
  )
}

export default function Login() {
  const navigate = useNavigate()
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [notice, setNotice] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)
  const [succeeded, setSucceeded] = useState(false)
  const cardControls = useAnimationControls()

  useEffect(() => {
    document.title = 'Sign in | Pearlline Dental Studio'
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')

    setError('')
    setNotice('')
    setSubmitting(true)
    try {
      await adminLogin(email, password, rememberMe)
      setSucceeded(true)
      // Let the success animation play before leaving the page.
      window.setTimeout(() => navigate('/admin/dashboard', { replace: true }), 750)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed. Please try again.')
      setSubmitting(false)
      void cardControls.start(shake)
    }
  }

  if (isAdminAuthenticated() && !succeeded) {
    return <Navigate to="/admin/dashboard" replace />
  }

  return (
    <main className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_12%_18%,rgba(208,239,245,0.6),transparent_34%),radial-gradient(ellipse_at_88%_82%,rgba(221,241,238,0.64),transparent_32%),#f6f9fa] px-7 py-12 max-[680px]:px-4 max-[680px]:py-6">
      <motion.div
        className="pointer-events-none absolute -left-37.5 -top-47.5 -z-10 h-90 w-90 rounded-full border border-cyan-900/10 before:absolute before:inset-6 before:rounded-full before:border before:border-cyan-900/10 after:absolute after:inset-12.5 after:rounded-full after:border after:border-cyan-900/10"
        aria-hidden="true"
        animate={{ y: [0, -16, 0], x: [0, 8, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-45 -right-50 -z-10 h-107.5 w-107.5 rounded-full border border-cyan-900/10 before:absolute before:inset-6 before:rounded-full before:border before:border-cyan-900/10 after:absolute after:inset-12.5 after:rounded-full after:border after:border-cyan-900/10"
        aria-hidden="true"
        animate={{ y: [0, 12, 0], x: [0, -10, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="pointer-events-none absolute left-[8%] top-[12%] -z-20 size-72 rounded-full bg-[#bfe8f0]/50 blur-3xl"
        aria-hidden="true"
        animate={{ x: [0, 60, -20, 0], y: [0, 30, 60, 0], scale: [1, 1.15, 0.95, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-[8%] right-[10%] -z-20 size-80 rounded-full bg-[#cdeee6]/55 blur-3xl"
        aria-hidden="true"
        animate={{ x: [0, -50, 20, 0], y: [0, -40, -10, 0], scale: [1, 0.9, 1.1, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.section
        className="grid w-full max-w-262.5 grid-cols-1 overflow-hidden rounded-3xl border border-[#dfe9ec]/90 bg-white shadow-[0_34px_90px_rgba(38,70,83,0.11),0_8px_24px_rgba(38,70,83,0.05)] min-[681px]:min-h-158.75 min-[681px]:grid-cols-[minmax(0,0.92fr)_minmax(430px,1fr)] max-[860px]:min-[681px]:grid-cols-[minmax(0,0.8fr)_minmax(390px,1fr)] max-[680px]:rounded-[20px]"
        initial={{ opacity: 0, y: 40, scale: 0.96, filter: 'blur(10px)' }}
        animate={
          succeeded
            ? { opacity: 0, y: -24, scale: 0.97, filter: 'blur(8px)', transition: { delay: 0.35, duration: 0.4, ease: 'easeIn' } }
            : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
        }
        transition={{ duration: 0.9, ease: easeOutExpo }}
        aria-label="Pearlline portal sign in"
      >
        <div className="relative flex min-h-full flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_75%_51%,rgba(255,255,255,0.94),rgba(255,255,255,0)_37%),linear-gradient(147deg,#eff9fb_0%,#e8f5f7_57%,#edf7f5_100%)] px-13 py-13.5 before:pointer-events-none before:absolute before:-bottom-38.75 before:-right-38.75 before:h-107.5 before:w-107.5 before:rounded-full before:border before:border-cyan-900/10 after:pointer-events-none after:absolute after:-bottom-28 after:-right-28 after:h-86 after:w-86 after:rounded-full after:border after:border-cyan-900/10 max-[860px]:min-[681px]:px-8.5 max-[860px]:min-[681px]:py-11 max-[680px]:min-h-45.5 max-[680px]:px-6.5 max-[680px]:py-6.25 max-[380px]:px-5">
          <div className="relative z-10">
            <motion.span
              className="inline-flex items-center gap-2.25 text-[12px] font-bold tracking-[0.17em] text-[#438b9f] max-[680px]:text-[10px]"
              initial={{ opacity: 0, letterSpacing: '0.4em' }}
              animate={{ opacity: 1, letterSpacing: '0.17em' }}
              transition={{ duration: 1, delay: 0.2, ease: easeOutExpo }}
            >
              <motion.span
                className="h-1.75 w-1.75 rounded-full bg-[#48a9c2] shadow-[0_0_0_4px_rgba(72,169,194,0.13)]"
                animate={{ scale: [1, 1.4, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              PEARLLINE DENTAL STUDIO
            </motion.span>
            <h1 className="mb-4 mt-7.5 font-display text-[clamp(42px,5vw,58px)] font-medium leading-[1.06] tracking-[-0.055em] text-[#1d3542] max-[680px]:mb-2 max-[680px]:mt-4.5 max-[680px]:text-[38px]">
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block"
                  initial={{ y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.35, ease: easeOutExpo }}
                >
                  Your smile,
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  className="block font-normal italic text-[#3199b7]"
                  initial={{ y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.5, ease: easeOutExpo }}
                >
                  our care.
                </motion.span>
              </span>
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.75, ease: easeOutExpo }}
              className="max-w-78.75 text-[16px] leading-[1.8] text-[#71838b] max-[680px]:max-w-61.25 max-[680px]:text-[13px] max-[680px]:leading-[1.6] max-[380px]:max-w-53.75">
              A calmer, more thoughtful dental experience starts with you.
              Welcome to your care portal.
            </motion.p>
          </div>

          <motion.div
            className="absolute bottom-23.75 right-3 z-10 grid h-73 w-70 place-items-center max-[860px]:min-[681px]:-right-9.5 max-[860px]:min-[681px]:scale-[0.82] max-[860px]:min-[681px]:origin-right max-[680px]:-bottom-12 max-[680px]:-right-8.75 max-[680px]:h-52.5 max-[680px]:w-50 max-[680px]:scale-[0.65] max-[680px]:origin-right max-[380px]:-right-15.5 max-[380px]:scale-[0.56]"
            initial={{ opacity: 0, scale: 0.86, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: 'easeOut' }}
          >
            <motion.div
              className="absolute h-62.5 w-62.5 rounded-full border border-dashed border-cyan-700/25 max-[680px]:h-46.25 max-[680px]:w-46.25"
              animate={{ rotate: 360 }}
              transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
              aria-hidden="true"
            >
              <span className="absolute left-8.5 top-7.25 h-2.25 w-2.25 rounded-full border-2 border-[#eaf7f8] bg-[#42a8c0] shadow-[0_0_0_4px_rgba(66,168,192,0.12)]" />
            </motion.div>
            <motion.div
              animate={{ y: [0, -10, 0], rotate: [0, 1.5, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ToothIllustration />
            </motion.div>
            <motion.div
              className="absolute -bottom-1 right-px z-20 flex items-center gap-2.75 whitespace-nowrap rounded-[13px] border border-[#e6eff0]/90 bg-white/95 px-4.25 py-3.25 shadow-[0_14px_30px_rgba(44,91,105,0.12)] max-[680px]:bottom-5.5 max-[680px]:right-2 max-[680px]:origin-bottom-right max-[680px]:scale-[0.82] max-[680px]:gap-2 max-[680px]:px-2.75 max-[680px]:py-2.25"
              initial={{ opacity: 0, x: 30, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ delay: 1.2, type: 'spring', stiffness: 200, damping: 18 }}
              whileHover={{ y: -4, scale: 1.03 }}
            >
              <motion.span
                className="grid h-8.75 w-8.75 place-items-center rounded-[10px] bg-[#e9f7f8] text-[21px] text-[#299bb8] max-[680px]:h-7.25 max-[680px]:w-7.25"
                animate={{ rotate: [0, 180, 360] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
              >
                ✦
              </motion.span>
              <span>
                <strong className="block text-[13px] font-semibold text-[#314b56]">
                  Care, made personal
                </strong>
                <small className="mt-0.75 block text-[12px] text-[#8a9ba1]">
                  Every visit, every smile.
                </small>
              </span>
            </motion.div>
          </motion.div>

          <div className="relative z-10 flex items-center gap-2.5 text-[13px] tracking-wide text-[#7c969e] max-[680px]:hidden">
            <span className="h-px w-6 bg-[#7bbaca]" />
            <span>Here for your brighter smile.</span>
          </div>
        </div>

        <motion.div animate={cardControls} className="grid place-items-center bg-white px-13.5 py-11.25 max-[860px]:min-[681px]:px-8.75 max-[860px]:min-[681px]:py-9.5 max-[680px]:px-6.5 max-[680px]:py-6.25 max-[380px]:px-5">
          <motion.div
            className="w-full max-w-100"
            variants={staggerContainer(0.07, 0.3)}
            initial="hidden"
            animate="show"
          >
            <motion.div variants={fadeUp} className="mb-3.75 flex h-23.25 w-full justify-center overflow-hidden max-[680px]:mb-3 max-[680px]:h-18.5">
              <img
                className="-mt-7 block h-37 w-59.5 object-contain max-[680px]:-mt-5.75 max-[680px]:h-30.25 max-[680px]:w-48.75"
                src="/logo.png"
                alt="Pearlline Smile Makeover Dental Studio"
              />
            </motion.div>

            <motion.div variants={fadeUp} className="mb-7.25 text-center max-[680px]:mb-6">
              <span className="inline-flex justify-center text-[11px] font-bold tracking-[0.19em] text-[#438b9f]">
                PATIENT &amp; TEAM PORTAL
              </span>
              <h2 className="mb-1.75 mt-2.5 font-display text-[40px] font-medium leading-[1.2] tracking-[-0.045em] text-[#203944] max-[680px]:text-[34px]">
                Welcome back
              </h2>
              <p className="text-[14px] leading-[1.6] text-[#84939a]">
                Sign in to continue to your Pearlline portal.
              </p>
            </motion.div>

            <motion.form className="flex flex-col" onSubmit={handleSubmit} variants={staggerContainer(0.07)}>
              <motion.label variants={fadeUp} className="mb-2 text-[14px] font-semibold text-[#41555e]" htmlFor="email">
                Email address
              </motion.label>
              <motion.div variants={fadeUp} className="group flex min-h-13 items-center gap-3 rounded-xl border border-[#e3eaec] bg-[#fbfcfc] px-4 transition-[border-color,box-shadow,background-color] duration-300 hover:border-[#cfdde1] focus-within:border-[#69b8cb] focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(77,171,194,0.14)]">
                <svg className="h-5 w-5 shrink-0 fill-none stroke-[#91a5ad] transition-all duration-300 group-focus-within:scale-110 group-focus-within:stroke-[#3a9bb2] [stroke-linecap:round] [stroke-linejoin:round] stroke-[1.6]" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3.5" y="5" width="17" height="14" rx="3" />
                  <path d="m5 7 7 5.5L19 7" />
                </svg>
                <input
                  className="min-w-0 flex-1 border-0 bg-transparent py-3.5 text-base text-[#30464f] outline-none placeholder:text-[#aab6bb]"
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </motion.div>

              <motion.div variants={fadeUp} className="mt-5 flex items-center justify-between">
                <label className="mb-2 text-[14px] font-semibold text-[#41555e]" htmlFor="password">
                  Password
                </label>
                <button
                  className="mb-2 border-0 bg-transparent p-0 text-[12px] font-semibold text-[#3599b4] transition hover:text-[#217f99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
                  type="button"
                  onClick={() => setNotice('Please contact your clinic administrator to reset your access.')}
                >
                  Forgot password?
                </button>
              </motion.div>
              <motion.div variants={fadeUp} className="group flex min-h-13 items-center gap-3 rounded-xl border border-[#e3eaec] bg-[#fbfcfc] px-4 transition-[border-color,box-shadow,background-color] duration-300 hover:border-[#cfdde1] focus-within:border-[#69b8cb] focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(77,171,194,0.14)]">
                <svg className="h-5 w-5 shrink-0 fill-none stroke-[#91a5ad] transition-all duration-300 group-focus-within:scale-110 group-focus-within:stroke-[#3a9bb2] [stroke-linecap:round] [stroke-linejoin:round] stroke-[1.6]" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="4" y="10" width="16" height="11" rx="2.5" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
                </svg>
                <input
                  className="min-w-0 flex-1 border-0 bg-transparent py-3.5 text-base text-[#30464f] outline-none placeholder:text-[#aab6bb]"
                  id="password"
                  name="password"
                  type={passwordVisible ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  className="grid h-9 w-8 shrink-0 place-items-center rounded-md border-0 bg-transparent p-0 [&_svg]:h-5 [&_svg]:w-5 [&_svg]:fill-none [&_svg]:stroke-[#91a5ad] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&_svg]:stroke-[1.6] hover:[&_svg]:stroke-[#348da5]"
                  type="button"
                  onClick={() => setPasswordVisible((visible) => !visible)}
                  aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                  aria-pressed={passwordVisible}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={passwordVisible ? 'hide' : 'show'}
                      className="grid place-items-center"
                      initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
                      transition={{ duration: 0.18 }}
                    >
                      {passwordVisible ? (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                          <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-3.1 3.8M6.2 6.2C4.1 7.7 3 12 3 12s3.5 7 9 7a10 10 0 0 0 3-.5" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
                          <circle cx="12" cy="12" r="2.5" />
                        </svg>
                      )}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </motion.div>

              <motion.label variants={fadeUp} className="mt-4.5 mb-5.75 inline-flex cursor-pointer items-center gap-2.5 self-start text-[14px] text-[#71828a]">
                <input
                  className="peer sr-only"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />
                <span className="grid h-4.5 w-4.5 place-items-center rounded border border-[#cddadd] bg-white transition peer-checked:border-[#41a4bd] peer-checked:bg-[#41a4bd] peer-checked:[&>svg]:opacity-100 peer-focus-visible:ring-2 peer-focus-visible:ring-cyan-700/30">
                  <svg className="h-3 w-3 fill-none stroke-white opacity-0 [stroke-linecap:round] [stroke-linejoin:round] [stroke-2 transition-opacity" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m3.5 8 3 3 6-6" />
                  </svg>
                </span>
                <span>Remember me</span>
              </motion.label>

              <AnimatePresence initial={false}>
                {error && (
                  <motion.p
                    key="login-error"
                    className="overflow-hidden rounded-xl border border-rose-200 bg-rose-50 px-4 text-[14px] leading-normal text-rose-700"
                    role="alert"
                    initial={{ opacity: 0, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                    animate={{ opacity: 1, height: 'auto', marginBottom: 14, paddingTop: 10, paddingBottom: 10 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                    transition={{ duration: 0.3, ease: easeOutExpo }}
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              <motion.button
                variants={fadeUp}
                className={`group relative flex min-h-13 items-center justify-center gap-3 overflow-hidden rounded-xl border-0 bg-linear-to-r px-4.5 text-base font-semibold ${succeeded ? 'from-emerald-500 to-emerald-600' : 'from-[#42b2cc] to-[#379dbb]'} tracking-[0.015em] text-white shadow-[0_8px_18px_rgba(48,155,184,0.19)] transition hover:from-[#36a7c3] hover:to-[#318eae] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 disabled:cursor-wait`}
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
                whileHover={submitting ? undefined : { y: -2, boxShadow: '0 14px 28px rgba(33, 145, 181, 0.3)' }}
                whileTap={submitting ? undefined : { scale: 0.97 }}
                transition={springSnappy}
              >
                {!submitting && (
                  <motion.span
                    className="shimmer pointer-events-none absolute inset-0"
                    animate={{ backgroundPositionX: ['150%', '-50%'] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'linear', repeatDelay: 1 }}
                    aria-hidden="true"
                  />
                )}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={succeeded ? 'done' : submitting ? 'loading' : 'idle'}
                    className="relative flex items-center gap-3"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.2 }}
                  >
                    {succeeded ? (
                      <>
                        <svg className="h-5 w-5 fill-none stroke-current" viewBox="0 0 24 24" aria-hidden="true">
                          <motion.path
                            d="m5 12.5 4.5 4.5L19 7.5"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.35, ease: 'easeOut' }}
                          />
                        </svg>
                        Welcome back!
                      </>
                    ) : submitting ? (
                      <>
                        <span className="size-4.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign in to portal
                        <svg className="h-5 w-5 fill-none stroke-current transition-transform duration-300 [stroke-linecap:round] [stroke-linejoin:round] stroke-[1.7] group-hover:translate-x-1" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M5 12h14m-6-6 6 6-6 6" />
                        </svg>
                      </>
                    )}
                  </motion.span>
                </AnimatePresence>
              </motion.button>

              <p className="mt-3 min-h-5 text-center text-[13px] leading-normal text-[#62828d]" role="status" aria-live="polite">
                <AnimatePresence mode="wait">
                  {notice && (
                    <motion.span
                      key={notice}
                      className="inline-block"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      {notice}
                    </motion.span>
                  )}
                </AnimatePresence>
              </p>
            </motion.form>

            <motion.div variants={fadeUp} className="mt-5 flex items-center justify-center gap-2 border-t border-[#eef1f2] pt-4.25 text-[13px] text-[#96a4a9]">
              <svg className="h-3.75 w-3.75 fill-none stroke-[#66aebc] [stroke-linecap:round] [stroke-linejoin:round] stroke-[1.6]" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3 5 6v5c0 4.7 2.8 8.2 7 10 4.2-1.8 7-5.3 7-10V6l-7-3Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>Your information is treated with care.</span>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.section>

      <motion.p
        className="absolute bottom-4.25 left-5 right-5 flex justify-center gap-2.25 text-[12px] tracking-[0.015em] text-[#9aa8ad] max-[680px]:text-[11px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.75, duration: 0.5 }}
      >
        © Pearlline Dental Studio
        <span className="text-[#c2cdd0]" aria-hidden="true">·</span>
        A brighter smile, together.
      </motion.p>
    </main>
  )
}
