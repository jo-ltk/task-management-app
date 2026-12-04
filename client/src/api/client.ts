const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api'
const TOKEN_KEY = 'taskflow-token'

export interface ApiErrorDetail {
  path: string
  message: string
}

export class ApiError extends Error {
  status: number
  details: ApiErrorDetail[]

  constructor(status: number, message: string, details: ApiErrorDetail[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

// Turns any thrown value into a message that can be shown to the user.
export function errorMessage(error: unknown) {
  if (error instanceof ApiError && error.details.length > 0) {
    return error.details.map((detail) => detail.message).join(' ')
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong. Please try again.'
}

// --- token storage ---

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string | null, remember = false) {
  try {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
    if (token) {
      const storage = remember ? localStorage : sessionStorage
      storage.setItem(TOKEN_KEY, token)
    }
  } catch {
    // Storage can be unavailable (private mode). The session just will not persist.
  }
}

// Called when the API says the stored token is no longer valid.
let onUnauthorized: (() => void) | null = null
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler
}

// --- requests ---

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

interface ApiResponse<T> {
  data?: T
  error?: string
  details?: ApiErrorDetail[]
}

export async function apiRequest<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection.')
  }

  if (response.status === 204) return undefined as T

  const json = (await response.json().catch(() => null)) as ApiResponse<T> | null

  if (!response.ok) {
    if (response.status === 401 && token && path !== '/auth/login') {
      onUnauthorized?.()
    }
    throw new ApiError(response.status, json?.error ?? `Request failed with status ${response.status}`, json?.details)
  }

  return json?.data as T
}

// Socket.IO runs on the API origin. With the default '/api' that is the app's own
// origin (the Vite dev server proxies /socket.io to the backend).
export const socketUrl = API_BASE_URL.startsWith('http') ? new URL(API_BASE_URL).origin : undefined
