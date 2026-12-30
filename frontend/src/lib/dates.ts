/** Há quantos dias de calendário, no horário local. */
export function daysAgo(iso: string, now = new Date()): string {
  const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const days = Math.round((day(now) - day(new Date(iso))) / 86_400_000)
  return days <= 0 ? 'hoje' : `há ${days}d`
}

/** `aaaa-mm-dd` para `dd/mm/aaaa`, sem conversão de fuso: é uma data, não um instante. */
export function formatDate(value: string): string {
  return value.split('-').reverse().join('/')
}

/** A data de hoje em `aaaa-mm-dd`, no horário local (`toISOString` usaria UTC). */
export function today(now = new Date()): string {
  const two = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
}
