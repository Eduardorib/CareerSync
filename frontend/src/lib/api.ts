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
