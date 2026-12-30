import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Foco de campos e botões (docs/11-design.md): uma só linha roxa, que cobre a borda
 * e é mais grossa que ela, sem mudar o tamanho do elemento.
 */
export const focusRing =
  'focus-visible:border-primary focus-visible:outline-3 focus-visible:-outline-offset-1 focus-visible:outline-primary'
