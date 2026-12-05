import { createStore } from 'zustand/vanilla'
import { getProduct, getProductVariant } from '@/data/catalog/catalog'
import { getOrderRule, isOrderQuantity } from './rules'
import {
  browserOrderStorage,
  readOrder,
  orderEnvelope,
  ORDER_STORAGE_KEY,
  orderLineSchema,
  getOrderLineKey,
} from './persistence'
import type { OrderLine, OrderStorage } from './persistence'
export type AddResult = 'added' | 'exists' | 'invalid' | 'consultation'
type OrderNotification = {
  id: number
  type: 'added' | 'removed' | 'cleared'
}
export type OrderState = {
  lines: OrderLine[]
  notice: string
  notification: OrderNotification | null
  add: (id: string, quantity: number | null, variantId?: string) => AddResult
  updateQuantity: (id: string, quantity: number, variantId?: string) => boolean
  updateVariant: (
    id: string,
    current: string | undefined,
    next: string,
  ) => boolean
  remove: (id: string, variantId?: string) => void
  clear: () => void
}
export function createOrderStore(
  storage: OrderStorage | undefined = browserOrderStorage(),
) {
  const recovered = readOrder(storage)
  const store = createStore<OrderState>()((set, get) => ({
    ...recovered,
    notification: null,
    add: (id, quantity, variantId) => {
      const product = getProduct(id)
      if (!product) return 'invalid'
      const rule = getOrderRule(product)
      if (rule.kind === 'consultation') return 'consultation'
      if (
        variantId !== undefined
          ? !getProductVariant(product, variantId)
          : product.variants.required
      )
        return 'invalid'
      const result = orderLineSchema.safeParse({
        productId: id,
        kind: rule.kind,
        quantity,
        ...(variantId ? { variantId } : {}),
      })
      if (
        !result.success ||
        (rule.kind === 'service'
          ? quantity !== null
          : !isOrderQuantity(product, quantity))
      )
        return 'invalid'
      const key = getOrderLineKey(result.data)
      if (get().lines.some((line) => getOrderLineKey(line) === key))
        return 'exists'
      set((state) => ({
        lines: [...state.lines, result.data],
        notification: { id: (state.notification?.id ?? 0) + 1, type: 'added' },
      }))
      return 'added'
    },
    updateQuantity: (id, quantity, variantId) => {
      const product = getProduct(id)
      if (!product || !isOrderQuantity(product, quantity)) return false
      const key = getOrderLineKey({ productId: id, variantId })
      const line = get().lines.find((item) => getOrderLineKey(item) === key)
      if (!line || line.kind !== 'quantity') return false
      const result = orderLineSchema.safeParse({ ...line, quantity })
      if (!result.success) return false
      set({
        lines: get().lines.map((item) =>
          getOrderLineKey(item) === key ? result.data : item,
        ),
      })
      return true
    },
    updateVariant: (id, current, next) => {
      const product = getProduct(id)
      if (!product || !getProductVariant(product, next)) return false
      const key = getOrderLineKey({ productId: id, variantId: current })
      const nextKey = getOrderLineKey({ productId: id, variantId: next })
      const lines = get().lines
      if (
        !lines.some((line) => getOrderLineKey(line) === key) ||
        lines.some((line) => getOrderLineKey(line) === nextKey)
      )
        return false
      set({
        lines: lines.map((line) =>
          getOrderLineKey(line) === key ? { ...line, variantId: next } : line,
        ),
      })
      return true
    },
    remove: (id, variantId) => {
      const key = getOrderLineKey({ productId: id, variantId })
      const state = get()
      const lines = state.lines.filter((line) => getOrderLineKey(line) !== key)
      if (lines.length === state.lines.length) return
      set({
        lines,
        notification: {
          id: (state.notification?.id ?? 0) + 1,
          type: 'removed',
        },
      })
    },
    clear: () => {
      set((state) => ({
        lines: [],
        notice: '',
        notification: state.lines.length
          ? { id: (state.notification?.id ?? 0) + 1, type: 'cleared' }
          : state.notification,
      }))
      try {
        storage?.removeItem(ORDER_STORAGE_KEY)
      } catch {
        set({
          notice:
            'La selección se vació en esta sesión, pero no se pudo borrar el almacenamiento local. Revisá los permisos del navegador.',
        })
      }
    },
  }))
  store.subscribe((state, previous) => {
    if (state.lines === previous.lines) return
    try {
      if (!storage) throw new Error('Storage unavailable')
      storage.setItem(
        ORDER_STORAGE_KEY,
        JSON.stringify(orderEnvelope(state.lines)),
      )
    } catch {
      store.setState({
        notice:
          'No se pudo guardar el pedido. La selección actual se conserva solo durante esta sesión.',
      })
    }
  })
  return store
}
export const orderStore = createOrderStore()
