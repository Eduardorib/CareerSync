// Componente no padrão do shadcn/ui, copiado para o repositório (ADR 0010).
import * as Primitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn, focusRing } from '@/lib/utils'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** Janela larga, só de consulta: tem botão de fechar e um clique fora também fecha. */
  viewer?: boolean
  children: ReactNode
}

export function Dialog({ open, onOpenChange, title, viewer = false, children }: Props) {
  return (
    <Primitive.Root open={open} onOpenChange={onOpenChange}>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 bg-black/60" />
        <Primitive.Content
          aria-describedby={undefined}
          // Em formulários, um clique fora não descarta o que foi digitado.
          onInteractOutside={viewer ? undefined : (event) => event.preventDefault()}
          className={cn(
            'fixed top-1/2 left-1/2 max-h-[90vh] w-[min(36rem,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-card p-5 text-foreground shadow-xl',
            viewer && 'flex w-[min(48rem,92vw)] flex-col',
          )}
        >
          <Primitive.Title className={cn('mb-4 text-lg font-semibold break-words', viewer && 'mb-7 pr-12')}>
            {title}
          </Primitive.Title>
          {viewer && (
            <Primitive.Close
              aria-label="Fechar"
              className={cn(
                'absolute top-3 right-3 flex size-11 cursor-pointer items-center justify-center rounded-[10px] hover:bg-accent',
                focusRing,
              )}
            >
              <X aria-hidden className="size-4" />
            </Primitive.Close>
          )}
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
