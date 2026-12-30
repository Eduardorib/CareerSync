import { BriefcaseBusiness } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'

const ERRORS: Record<string, string> = {
  nao_autorizado: 'Acesso negado. Esta conta do GitHub não tem acesso.',
  falha: 'Não foi possível entrar. Tente de novo.',
}

export function LoginPage() {
  const [params] = useSearchParams()
  // Só mensagens conhecidas: o parâmetro nunca é exibido.
  const error = ERRORS[params.get('erro') ?? '']

  return (
    <>
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="flex w-full max-w-sm flex-col items-center gap-5 rounded-2xl bg-card px-8 py-10 text-center">
          <span className="flex size-13 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <BriefcaseBusiness aria-hidden />
          </span>
          <h1 className="text-3xl font-semibold">CareerSync</h1>
          <p className="text-muted-foreground">Acompanhe suas candidaturas em um só lugar.</p>
          {error && (
            <p role="alert" className="rounded-[10px] border border-destructive p-3 text-destructive">
              {error}
            </p>
          )}
          <Button asChild className="w-full">
            <a href="/api/auth/login">Entrar com GitHub</a>
          </Button>
        </div>
      </main>
    </>
  )
}
