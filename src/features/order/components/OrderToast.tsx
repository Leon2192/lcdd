import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { IconButton } from '@/components/ui/IconButton'
import { orderStore } from '../store'
import type { OrderState } from '../store'

const messages = {
  added: 'Producto agregado al carrito',
  removed: 'Producto quitado del carrito',
  cleared: 'El carrito se vació',
}
const visibleMs = 5_000
const exitMs = 180

export function OrderToast() {
  const [notification, setNotification] =
    useState<OrderState['notification']>(null)
  const [closing, setClosing] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLElement | null>(null)

  useEffect(
    () =>
      orderStore.subscribe((state, previous) => {
        if (state.notification === previous.notification) return
        trigger.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null
        setClosing(false)
        setNotification(state.notification)
      }),
    [],
  )

  useEffect(() => {
    if (!notification) return
    const timer = window.setTimeout(
      () => {
        if (closing) setNotification(null)
        else close()
      },
      closing ? exitMs : visibleMs,
    )
    return () => window.clearTimeout(timer)
  }, [notification, closing])

  function close(restoreFocus = true) {
    if (restoreFocus && panel.current?.contains(document.activeElement))
      trigger.current?.focus({ preventScroll: true })
    setClosing(true)
  }

  return (
    <>
      <p role="status" aria-atomic="true" className="sr-only">
        {notification && !closing && (
          <span key={notification.id}>{messages[notification.type]}</span>
        )}
      </p>
      {notification && (
        <div
          key={notification.id}
          ref={panel}
          className="order-toast"
          data-closing={closing}
          inert={closing}
        >
          <span className="order-toast-icon">
            <Icon name="check" />
          </span>
          <div>
            <p aria-hidden="true">{messages[notification.type]}</p>
            {notification.type === 'added' && (
              <Link to="/arma-tu-pedido" onClick={() => close(false)}>
                Ver mi pedido
              </Link>
            )}
          </div>
          <IconButton label="Cerrar notificación" onClick={() => close()}>
            <Icon name="close" />
          </IconButton>
        </div>
      )}
    </>
  )
}
