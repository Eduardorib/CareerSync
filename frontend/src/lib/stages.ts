import type { ClosingReason, Stage } from '@/lib/applications'

/** Etapas na ordem das raias (docs/04-dominio.md). */
export const STAGES: { value: Stage; label: string; color: string }[] = [
  { value: 'interest', label: 'Interesse', color: 'text-stage-interest' },
  { value: 'applied', label: 'Inscrito', color: 'text-stage-applied' },
  { value: 'screening', label: 'Triagem', color: 'text-stage-screening' },
  { value: 'interview', label: 'Entrevista', color: 'text-stage-interview' },
  { value: 'technical_test', label: 'Teste técnico', color: 'text-stage-technical-test' },
  { value: 'offer', label: 'Proposta', color: 'text-stage-offer' },
  { value: 'closed', label: 'Encerrada', color: 'text-destructive' },
]

export const CLOSING_REASONS: { value: ClosingReason; label: string }[] = [
  { value: 'hired', label: 'Contratado' },
  { value: 'rejected', label: 'Reprovado' },
  { value: 'withdrawn', label: 'Desistência' },
  { value: 'no_response', label: 'Sem resposta' },
]
