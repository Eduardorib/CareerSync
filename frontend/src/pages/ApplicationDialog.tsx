import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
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

export function ApplicationPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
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
      navigate('/')
    },
  })

  const back = (
    <Button variant="secondary" onClick={() => navigate('/')}>
      <ArrowLeft aria-hidden />
      Voltar ao quadro
    </Button>
  )

  if (query.isPending) return <p>Carregando...</p>
  if (!query.data) {
    // 404 e endereço inválido são a mesma coisa para quem usa.
    const missing = query.error instanceof ApiError && [404, 422].includes(query.error.status)
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p>{missing ? 'Candidatura não encontrada.' : 'Não foi possível carregar.'}</p>
        {!missing && <Button onClick={() => query.refetch()}>Tentar de novo</Button>}
        {back}
      </div>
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

  return (
    <article className="flex max-w-3xl flex-col gap-4">
      <div className="self-start">{back}</div>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
        <div>
          <h1 className="text-xl font-semibold break-words">
            {application.role} — {application.company}
          </h1>
          <p className={`font-semibold ${stage?.color}`}>
            {stage?.label}
            {reason && ` · ${reason.label}`}
          </p>
        </div>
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

      <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2">
        <dt className="text-muted-foreground">Origem</dt>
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

      <section className="rounded-2xl bg-muted p-4">
        <h2 className="mb-2 font-semibold">Descrição da vaga</h2>
        {/* Sempre como texto, nunca como HTML. */}
        <p className="break-words whitespace-pre-wrap">{application.job_description ?? '—'}</p>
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
    </article>
  )
}
