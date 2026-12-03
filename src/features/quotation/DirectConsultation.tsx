import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { generateDirectConsultation } from './message'
import { MessageReview } from './MessageReview'
export function DirectConsultation({
  productId,
  variantId,
}: {
  productId: string
  variantId?: string | undefined
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Icon name="whatsapp" /> Consultar por este producto
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Consulta por el producto"
      >
        <MessageReview
          message={generateDirectConsultation(productId, variantId)}
          label="Mensaje de consulta"
          whatsappLabel="Consultar por WhatsApp"
        />
      </Modal>
    </>
  )
}
