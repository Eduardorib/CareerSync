import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BriefcaseBusiness, LogOut, SquareKanban } from 'lucide-react'
import { useEffect } from 'react'
import { Navigate, NavLink, Outlet } from 'react-router'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'
import { fetchMe, logout, UNAUTHORIZED } from '@/lib/api'

/** Estrutura das telas autenticadas; sem sessão, leva a Entrar. */
export function Layout() {
  const client = useQueryClient()
  const me = useQuery({ queryKey: ['me'], queryFn: fetchMe })
  const signOut = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      client.clear()
      client.setQueryData(['me'], null)
    },
  })

  useEffect(() => {
    const leave = () => client.setQueryData(['me'], null)
    window.addEventListener(UNAUTHORIZED, leave)
    return () => window.removeEventListener(UNAUTHORIZED, leave)
  }, [client])

  if (me.isPending) return <p className="p-6">Carregando...</p>
  if (me.isError) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 p-6">
        <p>Não foi possível carregar.</p>
        <Button onClick={() => me.refetch()}>Tentar de novo</Button>
      </div>
    )
  }
  if (!me.data) return <Navigate to="/entrar" replace />

  return (
    <div className="flex min-h-screen gap-3 p-3">
      <nav aria-label="Principal" className="flex w-54 flex-none flex-col gap-2 rounded-2xl bg-card p-3">
        <div className="flex items-center gap-2 px-1 pb-5 text-base font-semibold">
          <span className="flex size-9 items-center justify-center rounded-[9px] bg-primary text-primary-foreground">
            <BriefcaseBusiness aria-hidden className="size-4" />
          </span>
          CareerSync
        </div>
        <NavLink
          to="/"
          className="flex min-h-11 items-center gap-2 rounded-[10px] bg-accent px-3 font-semibold text-primary"
        >
          <SquareKanban aria-hidden className="size-4" />
          Candidaturas
        </NavLink>
        <div className="mt-auto flex flex-col gap-1 border-t border-border pt-3">
          <ThemeToggle />
          <span className="px-2 py-1 text-muted-foreground">{me.data.github_login}</span>
          <Button variant="ghost" onClick={() => signOut.mutate()} disabled={signOut.isPending}>
            <LogOut aria-hidden />
            Sair
          </Button>
          {signOut.isError && (
            <p role="alert" className="px-2 text-destructive">
              Não foi possível sair. Tente de novo.
            </p>
          )}
        </div>
      </nav>
      <main className="min-w-0 flex-1 rounded-2xl bg-card p-4">
        <Outlet />
      </main>
    </div>
  )
}
