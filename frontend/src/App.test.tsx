import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App.tsx'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
  document.documentElement.className = ''
})

function renderAt(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

function api(signedIn: boolean) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') return new Response(null, { status: 204 })
    if (!signedIn) return new Response(null, { status: 401 })
    return Response.json(
      url === '/api/me' ? { id: '1', github_login: 'ana', name: 'Ana' } : [],
    )
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

test('sem sessão, o quadro leva à tela Entrar', async () => {
  api(false)
  renderAt('/')

  const link = await screen.findByRole('link', { name: 'Entrar com GitHub' })
  expect(link.getAttribute('href')).toBe('/api/auth/login')
  expect(screen.queryByRole('alert')).toBeNull()
})

test('avisa quando a conta não tem acesso', () => {
  api(false)
  renderAt('/entrar?erro=nao_autorizado')

  expect(screen.getByRole('alert').textContent).toContain('Acesso negado')
})

test('não exibe o texto de um erro desconhecido', () => {
  api(false)
  renderAt('/entrar?erro=%3Cb%3Eoi')

  expect(screen.queryByRole('alert')).toBeNull()
})

test('com sessão, mostra o usuário e permite sair', async () => {
  const fetchMock = api(true)
  renderAt('/')

  expect(await screen.findByText('ana')).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Sair' }))

  expect(await screen.findByRole('link', { name: 'Entrar com GitHub' })).toBeDefined()
  expect(fetchMock).toHaveBeenCalledWith('/api/auth/logout', { method: 'POST' })
})

test('alterna o tema e guarda a escolha', () => {
  api(false)
  renderAt('/entrar')

  fireEvent.click(screen.getByRole('button', { name: 'Tema escuro' }))

  expect(document.documentElement.classList.contains('dark')).toBe(true)
  expect(localStorage.getItem('theme')).toBe('dark')
})
