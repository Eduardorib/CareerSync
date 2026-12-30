import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Trash2 } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { ApplicationForm } from '@/components/ApplicationForm'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { ApiError } from '@/lib/api'
import {
  type ApplicationFields,
  deleteApplication,
  getApplication,
  updateApplication,
} from '@/lib/applications'
import { formatDate } from '@/lib/dates'
import { CLOSING_REASONS, STAGES } from '@/lib/stages'

/** Candidatura aberta sobre o quadro; o endereço `/candidaturas/:id` continua valendo. */
export function ApplicationDialog() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const client = useQueryClient()
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  const key = ['application', id]
  const query = useQuery({
    queryKey: key,
    queryFn: () => getApplication(id),
    retry: false,
  })

  function refreshLists() {
    void client.invalidateQueries({ queryKey: ['applications'] })
    void client.invalidateQueries({ queryKey: ['sources'] })
  }

  const update = useMutation({
    mutationFn: (data: ApplicationFields) => updateApplication(id, data),
    onSuccess: (application) => {
      client.setQueryData(key, application)
      refreshLists()
      setDialog(null)
    },
  })
  const remove = useMutation({
    mutationFn: () => deleteApplication(id),
    onSuccess: () => {
      client.removeQueries({ queryKey: key })
      refreshLists()
      close()
    },
  })

  // Volta no histórico se veio do quadro; aberto pelo link direto, troca o endereço.
  function close() {
    if (location.state?.fromBoard) navigate(-1)
    else navigate('/', { replace: true })
  }

  const frame = (title: string, children: ReactNode) => (
    <Dialog open onOpenChange={close} title={title} viewer>
      {children}
    </Dialog>
  )

  if (query.isPending) return frame('Candidatura', <p>Carregando...</p>)
  if (!query.data) {
    // 404 e endereço inválido são a mesma coisa para quem usa.
    const missing = query.error instanceof ApiError && [404, 422].includes(query.error.status)
    return frame(
      'Candidatura',
      <div role="alert" className="flex flex-col items-start gap-3">
        <p>{missing ? 'Candidatura não encontrada.' : 'Não foi possível carregar.'}</p>
        {!missing && <Button onClick={() => query.refetch()}>Tentar de novo</Button>}
      </div>,
    )
  }

  const application = query.data
  const stage = STAGES.find((item) => item.value === application.stage)
  const reason = CLOSING_REASONS.find((item) => item.value === application.closing_reason)
  const open = (name: 'edit' | 'delete') => {
    update.reset()
    remove.reset()
    setDialog(name)
  }

  return frame(
    `${application.role} — ${application.company}`,
    <article className="flex min-h-0 flex-col gap-4">
      <header className="flex flex-none flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <p className={`text-lg font-semibold ${stage?.color}`}>
          {stage?.label}
          {reason && ` · ${reason.label}`}
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => open('edit')}>
            <Pencil aria-hidden />
            Editar
          </Button>
          <Button variant="destructive" onClick={() => open('delete')}>
            <Trash2 aria-hidden />
            Excluir
          </Button>
        </div>
      </header>

      <dl className="grid flex-none grid-cols-[max-content_1fr] gap-x-4 gap-y-2">
        <dt className="text-muted-foreground">Onde encontrou a vaga</dt>
        <dd className="break-words">{application.source ?? '—'}</dd>
        <dt className="text-muted-foreground">Link</dt>
        <dd className="break-all">
          {application.url ? (
            <a href={application.url} target="_blank" rel="noopener noreferrer"
              className="text-primary underline">
              {application.url}
            </a>
          ) : (
            '—'
          )}
        </dd>
        <dt className="text-muted-foreground">Data da candidatura</dt>
        <dd>{application.applied_on ? formatDate(application.applied_on) : '—'}</dd>
      </dl>

      {/* Só a descrição rola; o que está acima fica parado. */}
      <section className="flex min-h-32 flex-col rounded-2xl bg-muted p-4">
        <h2 id="job-description" className="mb-2 flex-none font-semibold">Descrição da vaga</h2>
        {/* Focável para rolar pelo teclado. Sempre como texto, nunca como HTML. */}
        <div
          role="region"
          aria-labelledby="job-description"
          tabIndex={0}
          className="min-h-0 overflow-y-auto break-words whitespace-pre-wrap outline-offset-2 focus-visible:outline-3 focus-visible:outline-primary"
        >
          {application.job_description ?? '—'}
        </div>
      </section>

      <Dialog open={dialog === 'edit'} onOpenChange={() => setDialog(null)} title="Editar candidatura">
        <ApplicationForm
          application={application}
          pending={update.isPending}
          failed={update.isError}
          // A etapa não muda por edição.
          onSubmit={(data) =>
            update.mutate({
              company: data.company,
              role: data.role,
              source: data.source,
              url: data.url,
              applied_on: data.applied_on,
              job_description: data.job_description,
            })
          }
          onCancel={() => setDialog(null)}
        />
      </Dialog>

      <Dialog open={dialog === 'delete'} onOpenChange={() => setDialog(null)} title="Excluir candidatura?">
        <p className="mb-4">
          Ela vai para a lixeira e é apagada definitivamente após 30 dias.
        </p>
        {remove.isError && (
          <p role="alert" className="mb-3 text-destructive">
            Não foi possível excluir. Tente de novo.
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDialog(null)}>Cancelar</Button>
          <Button variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate()}>
            Excluir
          </Button>
        </div>
      </Dialog>
    </article>,
  )
}
