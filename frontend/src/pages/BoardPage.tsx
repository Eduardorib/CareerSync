import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ApplicationForm } from '@/components/ApplicationForm'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { type ApplicationSummary, createApplication, listApplications } from '@/lib/applications'
import { daysAgo } from '@/lib/dates'
import { STAGES } from '@/lib/stages'

export function BoardPage() {
  const client = useQueryClient()
  const applications = useQuery({ queryKey: ['applications'], queryFn: listApplications })
  const [creating, setCreating] = useState(false)
  const create = useMutation({
    mutationFn: createApplication,
    onSuccess: () => {
      setCreating(false)
      void client.invalidateQueries({ queryKey: ['applications'] })
      void client.invalidateQueries({ queryKey: ['sources'] })
    },
  })

  function open() {
    create.reset()
    setCreating(true)
  }

  const newButton = (
    <Button onClick={open}>
      <Plus aria-hidden />
      Nova candidatura
    </Button>
  )
  const list = applications.data

  return (
    <>
      <div className="flex min-h-15 items-center justify-between gap-3 border-b border-border pb-3">
        <h1 className="text-xl font-semibold">Candidaturas</h1>
        {list && list.length > 0 && newButton}
      </div>

      {applications.isPending && <p className="py-6">Carregando...</p>}
      {applications.isError && !list && (
        <div role="alert" className="flex flex-col items-start gap-3 py-6">
          <p>Não foi possível carregar as candidaturas.</p>
          <Button onClick={() => applications.refetch()}>Tentar de novo</Button>
        </div>
      )}
      {list?.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-16">
          <p className="text-base text-muted-foreground">Você ainda não tem candidaturas.</p>
          {newButton}
        </div>
      )}
      {list && list.length > 0 && <Columns applications={list} />}

      <Dialog open={creating} onOpenChange={setCreating} title="Nova candidatura">
        <ApplicationForm
          pending={create.isPending}
          failed={create.isError}
          onSubmit={(data) => create.mutate(data)}
          onCancel={() => setCreating(false)}
        />
      </Dialog>
    </>
  )
}

function Columns({ applications }: { applications: ApplicationSummary[] }) {
  return (
    <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
      {STAGES.map((stage) => {
        // A API já devolve da mudança de etapa mais recente para a mais antiga.
        const cards = applications.filter((item) => item.stage === stage.value)
        return (
          <section
            key={stage.value}
            aria-label={stage.label}
            className="flex min-h-80 w-60 flex-none flex-col gap-2 rounded-2xl bg-board p-2"
          >
            <h2 className={`flex items-center gap-2 px-1 font-semibold ${stage.color}`}>
              {stage.label}
              <span className="text-muted-foreground">{cards.length}</span>
            </h2>
            <ul className="flex flex-col gap-2">
              {cards.map((item) => (
                <li key={item.id} className="rounded-[10px] bg-card-item p-3 shadow-sm">
                  <Link
                    to={`/candidaturas/${item.id}`}
                    className="font-semibold break-words outline-offset-2 hover:underline focus-visible:outline-3 focus-visible:outline-primary"
                  >
                    {item.role}
                  </Link>
                  <p className="break-words text-muted-foreground">{item.company}</p>
                  {item.source && (
                    <span className="mt-2 inline-block max-w-full rounded-md bg-muted px-2 py-0.5 break-words">
                      {item.source}
                    </span>
                  )}
                  <p className="mt-2 text-xs text-muted-foreground">
                    {daysAgo(item.stage_changed_at)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
