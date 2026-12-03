import { describe, it, expect } from 'vitest'
import { orderEnvelope, readOrder, ORDER_STORAGE_KEY } from './persistence'
import type { OrderStorage } from './persistence'
describe('Recuperación y limpieza resilientes', () => {
  it('conserva líneas recuperables aunque falle la escritura de limpieza', () => {
    const valid = {
      productId: 'P-003',
      kind: 'quantity' as const,
      quantity: 25,
    }
    const payload = JSON.stringify(orderEnvelope([valid, valid]))
    const storage: OrderStorage = {
      getItem: () => payload,
      setItem: () => {
        throw new Error('Quota')
      },
      removeItem: () => {
        throw new Error('Denied')
      },
    }
    const result = readOrder(storage)
    expect(result.lines).toEqual([valid])
    expect(result.notice).toContain(
      'No se pudo actualizar el almacenamiento local',
    )
  })
  it('rechaza metadatos personales ajenos al contrato persistido', () => {
    const remove: string[] = []
    const storage: OrderStorage = {
      getItem: () =>
        JSON.stringify({
          ...orderEnvelope([
            { productId: 'P-003', kind: 'quantity', quantity: 25 },
          ]),
          customerName: 'Privado',
        }),
      setItem: () => {},
      removeItem: (key) => {
        remove.push(key)
      },
    }
    expect(readOrder(storage).lines).toEqual([])
    expect(remove).toEqual([ORDER_STORAGE_KEY])
  })
  it('no afirma borrado exitoso si falla limpiar JSON corrupto', () => {
    const storage: OrderStorage = {
      getItem: () => '{corrupto',
      setItem: () => {},
      removeItem: () => {
        throw new Error('Denied')
      },
    }
    const result = readOrder(storage)
    expect(result.lines).toEqual([])
    expect(result.notice).toContain('no se pudo borrar')
  })
})

function savedOrder(catalogRevision: string, lines: readonly unknown[]) {
  let value: string | null = JSON.stringify({
    version: 1,
    catalogRevision,
    lines,
  })
  return {
    getItem: () => value,
    setItem: (_: string, stored: string) => {
      value = stored
    },
    removeItem: () => {
      value = null
    },
  }
}

it('recupera el kit genérico sin inventar un formato y conserva su cantidad', () => {
  const bath = { productId: 'P-002', kind: 'quantity', quantity: 14 } as const
  const generic = { ...bath, productId: 'P-001', quantity: 9 }
  const storage = savedOrder(
    '5207b6431d612f46412d96396b8ea88368ab0a3b2fd4144b8ebf90f746ee6a6f',
    [generic, bath],
  )
  expect(readOrder(storage)).toEqual({
    lines: [generic, bath],
    notice: expect.stringContaining('Elegí su presentación en el pedido'),
  })
  expect(storage.getItem()).toBe(JSON.stringify(orderEnvelope([generic, bath])))
  expect(readOrder(storage)).toEqual({ lines: [generic, bath], notice: '' })
})

it('migra Bolsa, Pillow y Craft sin fusionar líneas y avisa por IDs desconocidos', () => {
  const draft = { kind: 'quantity', quantity: 25 } as const
  const storage = savedOrder(
    '838d3fe0d6aba6ad5882f7e346a86d807139d80eb63c91cbbe9e5d1b1514b7e2',
    ['P-001', 'P-015', 'P-016', 'P-999'].map((productId, index) => ({
      ...draft,
      productId,
      quantity: 25 + index,
    })),
  )
  const expected = ['bolsa', 'pillow', 'craft'].map((variantId, index) => ({
    ...draft,
    productId: 'P-001',
    variantId,
    quantity: 25 + index,
  }))
  expect(readOrder(storage)).toEqual({
    lines: expected,
    notice: expect.stringContaining('Recuperamos parte'),
  })
  expect(readOrder(storage)).toEqual({ lines: expected, notice: '' })
})
