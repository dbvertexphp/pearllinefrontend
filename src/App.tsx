import { MotionConfig } from 'framer-motion'
import AppRoutes from './route/Routes'

export default function App() {
  return (
    // "user" respects the OS "reduce motion" setting for people who need it.
    <MotionConfig reducedMotion="user">
      <AppRoutes />
    </MotionConfig>
  )
}
