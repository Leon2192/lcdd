import type { ChangeEvent } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { siteConfig } from '@/config/site'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Checkbox } from '@/components/ui/Checkbox'
import { EventTypeField } from './EventTypeField'
import type { QuotationData } from './schema'

export function QuotationFields() {
  const {
    register,
    setValue,
    control,
    formState: { errors },
  } = useFormContext<QuotationData>()
  const dateUnknown = useWatch({ control, name: 'dateUnknown' })
  return (
    <>
      <Input
        label="Tu nombre (opcional)"
        autoComplete="name"
        {...register('name')}
      />
      <EventTypeField />
      <Input
        label="Fecha del evento (opcional)"
        type="date"
        lang={siteConfig.locale}
        hint="En la solicitud se mostrará como DD/MM/AAAA."
        disabled={dateUnknown}
        {...register('eventDate')}
        {...(errors.eventDate?.message
          ? { error: errors.eventDate.message }
          : {})}
      />
      <Checkbox
        label="Fecha por definir"
        {...register('dateUnknown', {
          onChange: (event: ChangeEvent<HTMLInputElement>) => {
            if (event.target.checked)
              setValue('eventDate', '', { shouldValidate: true })
          },
        })}
      />
      <Input
        label="Localidad (opcional)"
        autoComplete="address-level2"
        {...register('location')}
      />
      <Textarea
        label="Comentarios adicionales (opcional)"
        placeholder="¿Hay algo más que quieras contarnos?"
        {...register('comments')}
      />
    </>
  )
}
