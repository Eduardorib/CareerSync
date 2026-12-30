// Componente no padrão do shadcn/ui, copiado para o repositório (ADR 0010).
import * as Primitive from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
}

export function Dialog({ open, onOpenChange, title, children }: Props) {
  return (
    <Primitive.Root open={open} onOpenChange={onOpenChange}>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 bg-black/60" />
        <Primitive.Content
          aria-describedby={undefined}
          // Um clique fora não descarta o que foi digitado.
          onInteractOutside={(event) => event.preventDefault()}
          className="fixed top-1/2 left-1/2 max-h-[90vh] w-[min(36rem,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-card p-5 text-foreground shadow-xl"
        >
          <Primitive.Title className="mb-4 text-lg font-semibold">{title}</Primitive.Title>
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
