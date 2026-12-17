import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { resolveAssetUrl } from '../../lib/api'

interface AdminAvatarProps {
  name?: string
  /** Stored image path from the backend, e.g. /uploads/profile/abc.jpg */
  image?: string
  /** Local preview (object URL) shown before the upload finishes. */
  previewUrl?: string
  className?: string
  textClassName?: string
}

/** Round avatar: the profile photo when there is one, otherwise the first letter of the name. */
export default function AdminAvatar({ name, image, previewUrl, className = '', textClassName = '' }: AdminAvatarProps) {
  const src = previewUrl ?? resolveAssetUrl(image)
  const [failedSrc, setFailedSrc] = useState<string>()
  const showImage = Boolean(src) && failedSrc !== src
  const initial = (name?.trim().charAt(0) || 'A').toUpperCase()

  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        {showImage ? (
          <motion.img
            key={src}
            src={src}
            alt={name ? `${name}'s profile photo` : 'Profile photo'}
            className="absolute inset-0 size-full object-cover"
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onError={() => setFailedSrc(src)}
            draggable={false}
          />
        ) : (
          <motion.span
            key={`initial-${initial}`}
            className={`font-bold ${textClassName}`}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            aria-hidden="true"
          >
            {initial}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
