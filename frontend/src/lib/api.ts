export type User = { id: string; github_login: string; name: string | null }

/** null quando não há sessão. */
export async function fetchMe(): Promise<User | null> {
  const response = await fetch('/api/me')
  if (response.status === 401) return null
  if (!response.ok) throw new Error('Falha ao carregar o usuário')
  return (await response.json()) as User
}

export async function logout(): Promise<void> {
  const response = await fetch('/api/auth/logout', { method: 'POST' })
  if (!response.ok) throw new Error('Falha ao sair')
}

export const UNAUTHORIZED = 'careersync:unauthorized'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`Falha na API (${status})`)
    this.status = status
  }
}

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    ...(body !== undefined && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  })
  // Sessão expirada: a estrutura leva de volta a Entrar.
  if (response.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED))
  if (!response.ok) throw new ApiError(response.status)
  return (response.status === 204 ? undefined : await response.json()) as T
}
