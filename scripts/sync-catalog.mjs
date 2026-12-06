import { readFile, stat, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { format, resolveConfig } from 'prettier'
import { visualAssets } from '../src/config/media.ts'

const sourcePath = 'docs/catalog/PY01_catalogo_operativo_v2.0.json'
const source = new URL(`../${sourcePath}`, import.meta.url)
const target = new URL(
  '../src/data/catalog/catalog.generated.ts',
  import.meta.url,
)
const text = await readFile(source, 'utf8')
const data = JSON.parse(text)
assert.equal(data.schemaVersion, '2.0', 'Versión del modelo de catálogo')
assert.equal(data.products.length, 53, 'Cantidad de productos autorizados')
assert.equal(data.categories.length, 8, 'Cantidad de categorías autorizadas')
for (const list of [data.categories, data.products]) {
  for (const key of ['id', 'slug', 'name']) {
    assert.equal(
      new Set(list.map((item) => item[key])).size,
      list.length,
      `Valores duplicados: ${key}`,
    )
  }
  assert(
    list.every(({ slug }) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)),
    'Slugs de URL inválidos',
  )
}
const ids = new Set(data.products.map(({ id }) => id))
const categories = new Set(data.categories.map(({ id }) => id))
assert.deepEqual(
  [...categories],
  [
    'CAT-01',
    'CAT-02',
    'CAT-03',
    'CAT-04',
    'CAT-05',
    'CAT-06',
    'CAT-07',
    'CAT-08',
  ],
)
assert.deepEqual(
  [...categories].map((id) =>
    ['physical', 'digital'].map(
      (type) =>
        data.products.filter(
          (product) => product.categoryId === id && product.type === type,
        ).length,
    ),
  ),
  [
    [1, 4],
    [6, 0],
    [5, 0],
    [6, 0],
    [17, 0],
    [9, 0],
    [2, 0],
    [3, 0],
  ],
  'Distribución oficial de físicos y digitales',
)
const commercialIds = Array.from(
  { length: 14 },
  (_, index) => `P-${String(index + 1).padStart(3, '0')}`,
)
assert.deepEqual(
  data.products
    .flatMap(({ commercialId }) => (commercialId ? [commercialId] : []))
    .sort(),
  commercialIds,
)
assert.deepEqual(data.commercialGroupings, [
  {
    id: 'papeleria-completa',
    name: 'Papelería completa',
    categoryId: 'CAT-04',
  },
])
assert(!ids.has('papeleria-completa'))
// Huella del mapa vigente de identidades en orden de presentación.
const identityMap = [
  data.categories.map(({ id, name, slug }) => [id, name, slug]),
  data.products.map(({ id, name, slug, categoryId, type, commercialId }) => [
    id,
    name,
    slug,
    categoryId,
    type,
    commercialId ?? null,
  ]),
]
assert.equal(
  createHash('sha256').update(JSON.stringify(identityMap)).digest('hex'),
  'c1d2c75bb2547144195caca2aaa7f2ad1cec823384e741f8a2957c302a129fa8',
  'Las identidades del catálogo deben coincidir con el mapa vigente',
)
const approvedVariants = new Map([
  ['P-001', ['bolsa', 'pillow', 'craft']],
  ['P-004', ['madera', 'papel']],
  ['cajitas-o-bolsitas-con-dulces', ['bolsitas-con-gomitas']],
])
for (const product of data.products) {
  assert(
    categories.has(product.categoryId),
    `Categoría inválida: ${product.id}`,
  )
  assert.equal(product.identityStatus, 'confirmed')
  assert.equal(
    product.type === 'digital',
    product.selection.mode === 'service',
    `Selección incompatible: ${product.id}`,
  )
  if (product.type === 'digital')
    assert.equal(product.selection.minimumQuantity, null)
  const { minimumQuantity, minimumQuantityStatus, maximumQuantity } =
    product.selection
  if (maximumQuantity !== undefined)
    assert(
      product.type === 'physical' &&
        minimumQuantityStatus === 'confirmed' &&
        Number.isSafeInteger(minimumQuantity) &&
        minimumQuantity > 0 &&
        Number.isSafeInteger(maximumQuantity) &&
        maximumQuantity >= minimumQuantity,
      `Rango de cantidades inválido: ${product.id}`,
    )
  assert.equal(
    product.commercialId,
    commercialIds.includes(product.id) ? product.id : undefined,
  )
  const variants = product.variants.options ?? []
  assert.deepEqual(
    variants.map(({ id }) => id),
    approvedVariants.get(product.id) ?? [],
  )
  if (variants.length) assert.equal(product.variants.status, 'confirmed')
  if (product.id === 'P-001') assert.equal(product.variants.required, true)
  for (const related of product.relatedProducts.ids)
    assert(
      ids.has(related) && related !== product.id,
      `Relacionado inválido: ${product.id}/${related}`,
    )
}
for (const collection of data.collections)
  for (const id of collection.productIds)
    assert(ids.has(id), `Colección inválida: ${collection.id}/${id}`)
for (const note of data.pendingNotes)
  assert(ids.has(note.productId), 'Nota sin producto')
for (const id of data.featuredProducts.ids ?? [])
  assert(ids.has(id), 'Destacado inválido')
const registeredImages = []
for (const [id, image] of Object.entries(visualAssets.categories)) {
  assert(categories.has(id), `Imagen de categoría sin referencia: ${id}`)
  registeredImages.push(image)
}
for (const [id, images] of Object.entries(visualAssets.products)) {
  assert(ids.has(id), `Galería de producto sin referencia: ${id}`)
  registeredImages.push(...images)
}
for (const [id, images] of Object.entries(visualAssets.variantImages)) {
  const variants = approvedVariants.get(id)
  for (const [variant, image] of Object.entries(images)) {
    assert(
      variants?.includes(variant),
      `Imagen de presentación sin referencia: ${id}/${variant}`,
    )
    registeredImages.push(image)
  }
}
for (const { src, alt, width, height } of registeredImages) {
  assert(
    /^\/media\/[a-zA-Z0-9/_-]+\.(webp|png|jpe?g|avif)$/.test(src),
    `Ruta de imagen inválida: ${src}`,
  )
  assert(
    alt.trim() && width > 0 && height > 0,
    `Metadatos de imagen incompletos: ${src}`,
  )
  const file = await stat(new URL(`../public${src}`, import.meta.url)).catch(
    () => null,
  )
  assert(file?.isFile() && file.size > 0, `Falta el archivo de imagen: ${src}`)
}
const sha = createHash('sha256').update(text).digest('hex')
const output = await format(
  `// Generado por npm run catalog:sync. No editar manualmente.
// Fuente exclusiva: ${sourcePath}
import type { Catalog } from './types'
export const catalogSourceSha256 = '${sha}'
export const officialCatalog = ${JSON.stringify(data, null, 2)} as const satisfies Catalog
`,
  { ...(await resolveConfig(target.pathname)), parser: 'typescript' },
)
if (process.argv.includes('--check')) {
  const existing = await readFile(target, 'utf8').catch(() => '')
  assert.equal(
    existing,
    output,
    'Catálogo derivado desactualizado: ejecutar npm run catalog:sync y revisar cambios',
  )
  console.log(
    'Catálogo sincronizado: ocho categorías, 49 productos físicos y cuatro servicios digitales.',
  )
} else {
  await writeFile(target, output)
  console.log('Catálogo generado sin modificar el original. SHA-256: ' + sha)
}
