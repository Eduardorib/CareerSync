import { useQuery } from '@tanstack/react-query'
import { type FormEvent, type ReactNode, useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  type Application,
  type ClosingReason,
  listSources,
  type NewApplication,
  type Stage,
} from '@/lib/applications'
import { CLOSING_REASONS, STAGES } from '@/lib/stages'

const CONTROL =
  'min-h-11 w-full rounded-[10px] border border-input bg-transparent px-3 py-2 outline-offset-2 focus-visible:outline-3 focus-visible:outline-primary'

type Props = {
  /** Candidatura em edição; sem ela, o formulário cria e pede a etapa. */
  application?: Application
  pending: boolean
  failed: boolean
  onSubmit: (data: NewApplication) => void
  onCancel: () => void
}

type Errors = Partial<Record<'company' | 'role' | 'url' | 'closing_reason', string>>

export function ApplicationForm({ application, pending, failed, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState({
    company: application?.company ?? '',
    role: application?.role ?? '',
    source: application?.source ?? '',
    url: application?.url ?? '',
    applied_on: application?.applied_on ?? '',
    job_description: application?.job_description ?? '',
    stage: 'applied' as Stage,
    closing_reason: '' as ClosingReason | '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const sources = useQuery({ queryKey: ['sources'], queryFn: listSources })
  const sourcesId = useId()
  const closed = !application && values.stage === 'closed'

  function set(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const found: Errors = {}
    if (!values.company.trim()) found.company = 'Informe a empresa.'
    if (!values.role.trim()) found.role = 'Informe o cargo.'
    if (values.url.trim() && !/^https?:\/\/[^/\s]/i.test(values.url.trim())) {
      found.url = 'O link deve começar com http:// ou https://.'
    }
    if (closed && !values.closing_reason) found.closing_reason = 'Escolha o motivo.'
    setErrors(found)
    if (Object.keys(found).length > 0) return

    onSubmit({
      company: values.company,
      role: values.role,
      source: values.source.trim() || null,
      url: values.url.trim() || null,
      applied_on: values.applied_on || null,
      job_description: values.job_description.trim() || null,
      stage: values.stage,
      closing_reason: closed ? values.closing_reason || null : null,
    })
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <Field label="Empresa" error={errors.company}>
        {(props) => (
          <input {...props} className={CONTROL} maxLength={200} required value={values.company}
            onChange={(event) => set('company', event.target.value)} />
        )}
      </Field>
      <Field label="Cargo" error={errors.role}>
        {(props) => (
          <input {...props} className={CONTROL} maxLength={200} required value={values.role}
            onChange={(event) => set('role', event.target.value)} />
        )}
      </Field>
      <Field label="Origem">
        {(props) => (
          <input {...props} className={CONTROL} maxLength={200} list={sourcesId} value={values.source}
            onChange={(event) => set('source', event.target.value)} />
        )}
      </Field>
      <datalist id={sourcesId}>
        {sources.data?.map((source) => <option key={source} value={source} />)}
      </datalist>
      <Field label="Link da vaga" error={errors.url}>
        {(props) => (
          <input {...props} type="url" className={CONTROL} maxLength={2000} value={values.url}
            onChange={(event) => set('url', event.target.value)} />
        )}
      </Field>
      <Field label="Data da candidatura">
        {(props) => (
          <input {...props} type="date" className={CONTROL} value={values.applied_on}
            onChange={(event) => set('applied_on', event.target.value)} />
        )}
      </Field>
      {!application && (
        <Field label="Etapa">
          {(props) => (
            <select {...props} className={`${CONTROL} bg-card`} value={values.stage}
              onChange={(event) => set('stage', event.target.value)}>
              {STAGES.map((stage) => (
                <option key={stage.value} value={stage.value}>{stage.label}</option>
              ))}
            </select>
          )}
        </Field>
      )}
      {closed && (
        <Field label="Motivo do encerramento" error={errors.closing_reason}>
          {(props) => (
            <select {...props} className={`${CONTROL} bg-card`} value={values.closing_reason}
              onChange={(event) => set('closing_reason', event.target.value)}>
              <option value="">Escolha</option>
              {CLOSING_REASONS.map((reason) => (
                <option key={reason.value} value={reason.value}>{reason.label}</option>
              ))}
            </select>
          )}
        </Field>
      )}
      <Field label="Descrição da vaga">
        {(props) => (
          <textarea {...props} className={CONTROL} rows={6} maxLength={50000}
            value={values.job_description}
            onChange={(event) => set('job_description', event.target.value)} />
        )}
      </Field>
      {failed && (
        <p role="alert" className="text-destructive">
          Não foi possível salvar. Tente de novo.
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={pending}>Salvar</Button>
      </div>
    </form>
  )
}

type ControlProps = { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }

function Field(props: {
  label: string
  error?: string
  children: (control: ControlProps) => ReactNode
}) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-medium">{props.label}</label>
      {props.children({
        id,
        ...(props.error && { 'aria-invalid': true, 'aria-describedby': errorId }),
      })}
      {props.error && (
        <span id={errorId} className="text-destructive">{props.error}</span>
      )}
    </div>
  )
}
