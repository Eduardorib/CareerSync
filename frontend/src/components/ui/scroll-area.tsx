// Componente no padrão do shadcn/ui (ADR 0010). A barra é desenhada pela aplicação, e não
// pelo navegador, para ter a mesma espessura e o mesmo comportamento no Chrome e no Firefox.
import * as Primitive from '@radix-ui/react-scroll-area'
import type { ReactNode, Ref } from 'react'

type Props = {
  /** O elemento que de fato rola. */
  viewportRef?: Ref<HTMLDivElement>
  className?: string
  children: ReactNode
}

export function HorizontalScrollArea({ viewportRef, className, children }: Props) {
  return (
    <Primitive.Root type="always" className={`group relative ${className ?? ''}`}>
      {/* O espaço embaixo é da barra, para nada se mexer quando ela aparece. */}
      <Primitive.Viewport ref={viewportRef} className="w-full pb-4">
        {children}
      </Primitive.Viewport>
      {/* Escondida até o mouse estar sobre a área (ou o teclado, dentro dela). */}
      <Primitive.Scrollbar
        orientation="horizontal"
        className="group/bar flex h-3 touch-none flex-col p-0.5 opacity-0 transition-opacity select-none group-focus-within:opacity-100 group-hover:opacity-100 active:opacity-100"
      >
        {/* `flex-1` dá altura à alça; o Radix só define a largura. */}
        <Primitive.Thumb className="relative flex-1 rounded-full bg-input transition-colors duration-200 group-hover/bar:bg-primary group-active/bar:bg-primary" />
      </Primitive.Scrollbar>
    </Primitive.Root>
  )
}
