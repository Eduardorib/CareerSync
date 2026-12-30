import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, Outlet } from 'react-router'
import { ApplicationForm } from '@/components/ApplicationForm'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { HorizontalScrollArea } from '@/components/ui/scroll-area'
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
      {list && (
        <div className="relative">
          <Columns applications={list} />
          {list.length === 0 && (
            // Por cima das raias; só o aviso recebe cliques, e o resto continua rolando.
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
              <div className="pointer-events-auto flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6 text-center shadow-xl">
                <p className="text-base text-muted-foreground">Você ainda não tem candidaturas.</p>
                {newButton}
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog open={creating} onOpenChange={setCreating} title="Nova candidatura">
        <ApplicationForm
          pending={create.isPending}
          failed={create.isError}
          onSubmit={(data) => create.mutate(data)}
          onCancel={() => setCreating(false)}
        />
      </Dialog>
      <Outlet />
    </>
  )
}

function Columns({ applications }: { applications: ApplicationSummary[] }) {
  const board = useRef<HTMLDivElement>(null)

  // Roda do mouse sobre o quadro: para cima vai à direita, para baixo à esquerda.
  useEffect(() => {
    const element = board.current
    if (!element) return
    // A roda anda em degraus; a posição persegue o destino a cada quadro para ficar fluida.
    let position = 0
    let target = 0
    let frame = 0
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    function step() {
      position += (target - position) * (still ? 1 : 0.2)
      const arrived = Math.abs(target - position) < 0.5
      if (arrived) position = target
      element!.scrollLeft = position
      frame = arrived ? 0 : requestAnimationFrame(step)
    }

    // Arrastar a barra interrompe a animação; ela fica ao lado do elemento que rola.
    const area = element.parentElement ?? element
    function stop() {
      cancelAnimationFrame(frame)
      frame = 0
    }

    function onWheel(event: WheelEvent) {
      // Zoom e rolagem já horizontal (touchpad) seguem o navegador.
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      // Uma raia cheia continua rolando os próprios cartões.
      const list = (event.target as Element).closest('ul')
      if (list && list.scrollHeight > list.clientHeight) return
      if (element!.scrollWidth <= element!.clientWidth) return
      event.preventDefault()
      // Alguns navegadores informam o movimento em linhas, não em pixels.
      if (!frame) position = target = element!.scrollLeft
      const delta = event.deltaY * (event.deltaMode === 1 ? 40 : 1)
      const end = element!.scrollWidth - element!.clientWidth
      target = Math.min(end, Math.max(0, target - delta))
      if (!frame) frame = requestAnimationFrame(step)
    }
    // O `onWheel` do React é passivo e não permite `preventDefault`.
    element.addEventListener('wheel', onWheel, { passive: false })
    area.addEventListener('pointerdown', stop)
    return () => {
      stop()
      element.removeEventListener('wheel', onWheel)
      area.removeEventListener('pointerdown', stop)
    }
  }, [])

  return (
    <HorizontalScrollArea viewportRef={board} className="mt-3">
      <div className="flex gap-3">
      {STAGES.map((stage) => {
        // A API já devolve da mudança de etapa mais recente para a mais antiga.
        const cards = applications.filter((item) => item.stage === stage.value)
        return (
          <section
            key={stage.value}
            aria-label={stage.label}
            className="flex h-[50vh] min-h-64 w-60 flex-none flex-col gap-2 rounded-2xl bg-board p-2"
          >
            <h2 className={`flex flex-none items-center gap-2 px-1 font-semibold ${stage.color}`}>
              {stage.label}
              <span className="text-muted-foreground">{cards.length}</span>
            </h2>
            {/* A raia tem altura fixa; os cartões rolam dentro dela. */}
            <ul className="-m-0.5 flex min-h-0 flex-col gap-2 overflow-y-auto p-0.5">
              {cards.map((item) => (
                <li
                  key={item.id}
                  className="relative rounded-[10px] bg-card-item p-3 shadow-sm hover:ring-2 hover:ring-primary"
                >
                  <Link
                    to={`/candidaturas/${item.id}`}
                    state={{ fromBoard: true }}
                    // O `after` estende o link a todo o cartão, sem repetir o texto para leitores de tela.
                    className="font-semibold break-words outline-offset-2 after:absolute after:inset-0 after:rounded-[10px] focus-visible:outline-3 focus-visible:outline-primary"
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
    </HorizontalScrollArea>
  )
}
