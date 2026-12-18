import {
  clearAdminSession,
  getAdminSession,
  saveAdminSession,
  updateAdminSession,
  type AdminSession,
  type AdminUser,
} from '../route/auth'

export const API_ORIGIN =
  (import.meta.env.VITE_API_URL as string | undefined)
    ?.trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '') || ''

export const API_BASE_URL = API_ORIGIN ? `${API_ORIGIN}/api` : '/api'

export class ApiError extends Error {
  status: number
  errors?: { field: string; message: string }[]

  constructor(message: string, status: number, errors?: { field: string; message: string }[]) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message =
      data?.errors?.[0]?.message || data?.message || `Request failed (${response.status})`
    throw new ApiError(message, response.status, data?.errors)
  }
  return data as T
}

async function rawRequest(path: string, init: RequestInit = {}, token?: string) {
  const headers = new Headers(init.headers)
  // FormData sets its own multipart boundary, so only default to JSON for other bodies.
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  try {
    return await fetch(`${API_BASE_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError('Cannot reach the server. Please check that the backend is running.', 0)
  }
}

let refreshPromise: Promise<string | null> | null = null

function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const session = getAdminSession()
      if (!session) return null
      const response = await rawRequest('/refresh-token', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      })
      if (!response.ok) return null
      const data = (await response.json()) as { accessToken: string; refreshToken: string }
      updateAdminSession({ accessToken: data.accessToken, refreshToken: data.refreshToken })
      return data.accessToken
    })()
      .catch(() => null)
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

/** Authenticated request: adds the admin token and refreshes it once on 401. */
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = getAdminSession()
  let response = await rawRequest(path, init, session?.accessToken)

  if (response.status === 401 && session) {
    const newToken = await refreshAccessToken()
    if (!newToken) {
      clearAdminSession()
      throw new ApiError('Your session has expired. Please sign in again.', 401)
    }
    response = await rawRequest(path, init, newToken)
  }

  if (response.status === 401) clearAdminSession()
  return parseResponse<T>(response)
}

export async function adminLogin(email: string, password: string, remember: boolean) {
  const response = await rawRequest('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  const data = await parseResponse<Omit<AdminSession, 'user'> & { user: AdminUser }>(response)
  saveAdminSession(
    { accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user },
    remember,
  )
  return data.user
}

export async function fetchAdminProfile() {
  const data = await apiRequest<{ admin: AdminUser }>('/admin/profile')
  updateAdminSession({ user: data.admin })
  return data.admin
}

export async function updateAdminProfile(changes: Partial<Pick<AdminUser, 'name' | 'email' | 'mobile'>>) {
  const data = await apiRequest<{ admin: AdminUser }>('/admin/profile', {
    method: 'PUT',
    body: JSON.stringify(changes),
  })
  updateAdminSession({ user: data.admin })
  return data.admin
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
) {
  return apiRequest<{ success: boolean; message: string }>('/admin/profile/password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
  })
}

export const MAX_PROFILE_IMAGE_BYTES = 2 * 1024 * 1024
export const PROFILE_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function uploadAdminProfileImage(file: File) {
  const body = new FormData()
  body.append('image', file)
  const data = await apiRequest<{ admin: AdminUser }>('/admin/profile/image', { method: 'PUT', body })
  updateAdminSession({ user: data.admin })
  return data.admin
}

export async function removeAdminProfileImage() {
  const data = await apiRequest<{ admin: AdminUser }>('/admin/profile/image', { method: 'DELETE' })
  updateAdminSession({ user: data.admin })
  return data.admin
}

/** Turns a stored image path like /uploads/profile/x.jpg into a URL the browser can load. */
export function resolveAssetUrl(path?: string) {
  if (!path) return undefined
  if (/^(https?:\/\/|blob:|data:)/i.test(path)) return path
  if (API_ORIGIN) {
    const normalized = path.startsWith('/') ? path : `/${path}`
    return `${API_ORIGIN}${normalized}`
  }
  return path
}

export async function adminLogout() {
  const session = getAdminSession()
  try {
    if (session) {
      await apiRequest(`/logout/${session.user._id}`, { method: 'POST' })
    }
  } catch {
    // Even if the server call fails, the local session is cleared below.
  } finally {
    clearAdminSession()
  }
}
