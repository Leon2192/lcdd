import type { ProductId } from '@/data/catalog/catalog'

// Propuestas de texto V1.0; sin aprobación institucional definitiva.
export const editorialContent = {
  about: {
    heroProductId: 'tarjetas-con-bombon',
    title: 'Los grandes momentos están hechos de pequeños detalles',
    intro:
      'Productos personalizados, souvenirs e invitaciones digitales para acompañar tu evento.',
    body: 'En La Casa del Detalle podés explorar propuestas para tu celebración, reunir una selección y contarnos qué estás buscando. La solicitud se conversa por WhatsApp para definir los detalles de la cotización.',
  },
  professionals: {
    heroProductId: 'P-012',
    title: 'Cada evento empieza con una conversación',
    intro:
      'Un espacio para profesionales que buscan detalles personalizados para sus eventos.',
    body: 'Explorá el catálogo, prepará una selección y compartí el contexto del evento. La disponibilidad, las opciones y las condiciones de cada propuesta se consultan de forma personalizada.',
  },
  inspiration: {
    heroProductId: 'conos',
    title: 'Ideas que hacen único tu evento',
    intro:
      'Descubrí combinaciones de productos y detalles para inspirarte y preparar tu selección.',
  },
} as const

export const editorialCollectionCovers: Readonly<
  Partial<Record<string, ProductId>>
> = {
  'COL-001': 'P-002',
  'COL-002': 'P-003',
  'COL-003': 'P-012',
  'COL-004': 'P-004',
  'COL-005': 'P-006',
}
