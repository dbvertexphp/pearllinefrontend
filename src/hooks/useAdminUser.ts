import { useEffect, useState } from 'react'
import { ADMIN_SESSION_EVENT, ADMIN_SESSION_KEY, getAdminSession, type AdminUser } from '../route/auth'

/** Current admin from the stored session; re-renders when the session changes. */
export function useAdminUser(): AdminUser | null {
  const [user, setUser] = useState(() => getAdminSession()?.user ?? null)

  useEffect(() => {
    const sync = () => setUser(getAdminSession()?.user ?? null)
    const onStorage = (event: StorageEvent) => {
      if (event.key === ADMIN_SESSION_KEY || event.key === null) sync()
    }
    window.addEventListener(ADMIN_SESSION_EVENT, sync)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(ADMIN_SESSION_EVENT, sync)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  return user
}
