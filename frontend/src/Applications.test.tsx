import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App.tsx'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const SAVED = {
  id: 'a1',
  company: 'Empresa X',
  role: 'Dev backend',
  source: 'LinkedIn',
  url: null,
  applied_on: '2026-12-28',
  job_description: '<b>texto</b>',
  stage: 'interview',
  closing_reason: null,
  stage_changed_at: new Date().toISOString(),
}

type Call = { method: string; url: string; body?: Record<string, unknown> }

function api(items: (typeof SAVED)[], failing: Record<string, number> = {}) {
  const calls: Call[] = []
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET'
    const body = init?.body ? JSON.parse(init.body as string) : undefined
    calls.push({ method, url, body })
    const failure = failing[`${method} ${url}`]
    if (failure) return new Response(null, { status: failure })
    if (url === '/api/me') return Response.json({ id: '1', github_login: 'ana', name: null })
    if (url === '/api/sources') return Response.json(['LinkedIn'])
    if (method === 'DELETE') return new Response(null, { status: 204 })
    if (url === '/api/applications' && method === 'GET') return Response.json(items)
    return Response.json({ ...SAVED, ...body }, { status: method === 'POST' ? 201 : 200 })
  })
  return calls
}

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

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
const click = async (name: string) =>
  fireEvent.click(await screen.findByRole('button', { name }))

test('mostra cada candidatura na raia da sua etapa', async () => {
  api([SAVED])
  renderAt('/')

  const column = await screen.findByRole('region', { name: 'Entrevista' })
  expect(within(column).getByRole('link', { name: 'Dev backend' })).toBeDefined()
  expect(within(column).getByText('hoje')).toBeDefined()
  expect(screen.getAllByRole('region')).toHaveLength(7)
})

test('não envia sem empresa e cargo, nem com link inválido', async () => {
  const calls = api([])
  renderAt('/')

  await click('Nova candidatura')
  type('Link da vaga', 'javascript:alert(1)')
  await click('Salvar')

  expect(screen.getByText('Informe a empresa.')).toBeDefined()
  expect(screen.getByText('Informe o cargo.')).toBeDefined()
  expect(screen.getByText(/O link deve começar/)).toBeDefined()
  expect(calls.some((call) => call.method === 'POST')).toBe(false)
})

test('exige o motivo ao criar já encerrada', async () => {
  const calls = api([])
  renderAt('/')

  await click('Nova candidatura')
  type('Empresa', 'Empresa X')
  type('Cargo', 'Dev')
  type('Etapa', 'closed')
  await click('Salvar')
  expect(screen.getByText('Escolha o motivo.')).toBeDefined()

  type('Motivo do encerramento', 'rejected')
  await click('Salvar')

  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(calls.find((call) => call.method === 'POST')?.body).toMatchObject({
    company: 'Empresa X',
    role: 'Dev',
    stage: 'closed',
    closing_reason: 'rejected',
    source: null,
    url: null,
  })
})

test('mantém o digitado quando salvar falha', async () => {
  api([], { 'POST /api/applications': 500 })
  renderAt('/')

  await click('Nova candidatura')
  type('Empresa', 'Empresa X')
  type('Cargo', 'Dev')
  await click('Salvar')

  expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível salvar')
  expect((screen.getByLabelText('Empresa') as HTMLInputElement).value).toBe('Empresa X')
})

test('mostra a descrição como texto e edita sem enviar a etapa', async () => {
  const calls = api([SAVED])
  renderAt('/candidaturas/a1')

  expect(await screen.findByText('<b>texto</b>')).toBeDefined()
  expect(screen.getByText('28/12/2026')).toBeDefined()
  await click('Editar')
  expect(screen.queryByLabelText('Etapa')).toBeNull()
  type('Cargo', 'Dev pleno')
  await click('Salvar')

  expect(await screen.findByRole('heading', { name: 'Dev pleno — Empresa X' })).toBeDefined()
  const patch = calls.find((call) => call.method === 'PATCH')
  expect(patch?.body).not.toHaveProperty('stage')
  expect(patch?.body).not.toHaveProperty('closing_reason')
})

test('pede confirmação antes de excluir', async () => {
  const calls = api([])
  renderAt('/candidaturas/a1')

  await click('Excluir')
  expect(screen.getByRole('dialog').textContent).toContain('30 dias')
  expect(calls.some((call) => call.method === 'DELETE')).toBe(false)
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Excluir' }))

  expect(await screen.findByText('Você ainda não tem candidaturas.')).toBeDefined()
  expect(calls.some((call) => call.method === 'DELETE')).toBe(true)
})

test('avisa quando a candidatura não existe', async () => {
  api([], { 'GET /api/applications/a1': 404 })
  renderAt('/candidaturas/a1')

  expect(await screen.findByText('Candidatura não encontrada.')).toBeDefined()
})

test('sessão expirada leva a Entrar', async () => {
  api([], { 'GET /api/applications': 401 })
  renderAt('/')

  expect(await screen.findByRole('link', { name: 'Entrar com GitHub' })).toBeDefined()
})
