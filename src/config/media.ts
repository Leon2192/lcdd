import type { CatalogImage } from '@/data/catalog/types'
import type { officialCatalog } from '@/data/catalog/catalog.generated'
// Registro único: agregar solamente archivos locales con aprobación de uso y alt real.
export type LocalImage = CatalogImage & { src: `/media/${string}` }
export type HomeMediaSlot =
  | 'hero'
  | 'inspiration-1'
  | 'inspiration-2'
  | 'inspiration-3'
  | 'about'
  | 'conversion'
type CategoryId = (typeof officialCatalog.categories)[number]['id']
type ProductId = (typeof officialCatalog.products)[number]['id']
type CollectionId = (typeof officialCatalog.collections)[number]['id']
const saveTheDate: LocalImage = {
  src: '/media/products/save-the-date.webp',
  alt: 'Tarjeta Save the date con foto de una pareja y un calendario al pie',
  width: 736,
  height: 1104,
  origin: 'lcdd-supplied',
  fit: 'contain',
}
export const visualAssets: {
  banners: Record<'details' | 'combos', LocalImage>
  logo: LocalImage | null
  home: Partial<Record<HomeMediaSlot, LocalImage>>
  categories: Partial<Record<CategoryId, LocalImage>>
  products: Partial<Record<ProductId, readonly LocalImage[]>>
  variantImages: Partial<
    Record<ProductId, Readonly<Record<string, LocalImage>>>
  >
  collections: Partial<Record<CollectionId, LocalImage>>
} = {
  banners: {
    details: {
      src: '/media/home/banner1.webp',
      alt: 'Descubrí detalles personalizados que hacen única tu celebración. Vasos, abanicos y kits antiresaca personalizados.',
      width: 1448,
      height: 1086,
      origin: 'lcdd-supplied',
    },
    combos: {
      src: '/media/home/banner2.webp',
      alt: 'Combiná nuestros productos y creá una propuesta personalizada para tu evento.',
      width: 1448,
      height: 1086,
      origin: 'lcdd-supplied',
    },
  },
  logo: {
    src: '/media/brand/lcdd-logo-transparente.webp',
    alt: 'Logo de La Casa del Detalle',
    width: 448,
    height: 224,
    origin: 'lcdd-supplied',
  },
  home: {
    hero: {
      src: '/media/home/hero-v01.webp',
      alt: 'Home principal',
      width: 1600,
      height: 1200,
    },
    'inspiration-1': {
      src: '/media/home/inspiration-1-v01.webp',
      alt: 'Inspiración 1',
      width: 1200,
      height: 900,
    },
    'inspiration-2': {
      src: '/media/home/inspiration-2-v01.webp',
      alt: 'Inspiración 2',
      width: 1200,
      height: 900,
    },
    'inspiration-3': {
      src: '/media/home/inspiration-3-v01.webp',
      alt: 'Inspiración 3',
      width: 1200,
      height: 900,
    },
    about: {
      src: '/media/home/hero-v01.webp',
      alt: 'Home principal',
      width: 1600,
      height: 1200,
    },
    conversion: {
      src: '/media/home/hero-v01.webp',
      alt: 'Home principal',
      width: 1600,
      height: 1200,
    },
  },
  categories: {
    'CAT-03': {
      src: '/media/categories/experiencias-y-detalles.webp',
      alt: 'Cartel de bienvenida y agradecimiento junto a una mesa de detalles para invitados',
      width: 736,
      height: 1307,
      origin: 'lcdd-supplied',
      fit: 'contain',
    },
    'CAT-07': {
      src: '/media/categories/kits.webp',
      alt: 'Kit de baño con artículos etiquetados dispuestos en una bandeja',
      width: 736,
      height: 736,
      origin: 'lcdd-supplied',
      objectPosition: '50% 60%',
    },
    'CAT-05': {
      src: '/media/categories/souvenirs-personalizados.webp',
      alt: 'Frascos de recuerdo con etiquetas florales personalizadas',
      width: 736,
      height: 981,
      origin: 'lcdd-supplied',
      objectPosition: '50% 58%',
    },
    'CAT-04': {
      src: '/media/categories/papeleria-eventos.webp',
      alt: 'Tarjeta de número de mesa con el retrato de una pareja sobre un soporte dorado',
      width: 736,
      height: 736,
      origin: 'lcdd-supplied',
      objectPosition: '50% 48%',
    },
    'CAT-01': saveTheDate,
  },
  variantImages: {
    'cajitas-o-bolsitas-con-dulces': {
      'bolsitas-con-gomitas': {
        src: '/media/products/bolsitas-con-gomitas.webp',
        alt: 'Bolsitas transparentes con gomitas de colores y etiquetas redondas',
        width: 1536,
        height: 1024,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    },
    'P-004': {
      madera: {
        src: '/media/products/abanicos-de-madera.webp',
        alt: 'Abanicos calados de madera con lazos y etiquetas redondas',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
      papel: {
        src: '/media/products/abanicos-personalizados.webp',
        alt: 'Abanicos rectangulares con diseño floral, nombres y mango de madera',
        width: 1220,
        height: 1620,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    },
  },
  products: {
    'carteles-de-cortejo': [
      {
        src: '/media/products/cartel-de-cortejo.webp',
        alt: 'Cartel de cortejo blanco con cordón, hojas verdes y una frase para la entrada',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'libro-de-firmas': [
      {
        src: '/media/products/libro-de-firmas.webp',
        alt: 'Libro de firmas para una fiesta de quince con tapa blanca y flores azules',
        width: 1086,
        height: 1448,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    anotadores: [
      {
        src: '/media/products/anotadores.webp',
        alt: 'Dos anotadores personalizados con iniciales, elásticos y bolígrafos',
        width: 1200,
        height: 1600,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-001': [
      {
        src: '/media/products/kit-antiresaca-bolsa-personalizado.webp',
        alt: 'Bolsa de kit antiresaca con cordón y estampa roja',
        width: 719,
        height: 1280,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'kit-antiresaca-pillow': [
      {
        src: '/media/products/kit-antiresaca-pillow-blanco.webp',
        alt: 'Cajas blancas de kit antiresaca Pillow con flores y texto impreso',
        width: 1200,
        height: 1600,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'kit-antiresaca-craft': [
      {
        src: '/media/products/kit-antiresaca-craft-recorte.webp',
        alt: 'Sobres kraft de kit antiresaca con la frase El amor es la mejor medicina',
        width: 197,
        height: 252,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'album-qr': [
      {
        src: '/media/products/album-digital-qr.webp',
        alt: 'Tarjeta de álbum digital con corazones rojos y un diseño de código QR',
        width: 1135,
        height: 1600,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'tic-tac': [
      {
        src: '/media/products/tic-tac-personalizado.webp',
        alt: 'Dos cajitas transparentes de Tic Tac blancos con etiquetas verdes personalizadas',
        width: 1024,
        height: 1024,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'coronitas-con-bombones': [
      {
        src: '/media/products/coronitas-rosadas.webp',
        alt: 'Tres coronitas rosadas con bombones y etiquetas redondas personalizadas',
        width: 1536,
        height: 1024,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
      {
        src: '/media/products/coronitas-verdes.webp',
        alt: 'Dos coronitas transparentes con bombones verdes y etiquetas personalizadas',
        width: 1536,
        height: 1024,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    perfuminas: [
      {
        src: '/media/products/perfuminas-personalizadas.webp',
        alt: 'Frascos con atomizador y etiquetas florales personalizadas',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    burbujeros: [
      {
        src: '/media/products/burbujeros-personalizados.webp',
        alt: 'Tres burbujeros transparentes con tapas de corazón y etiquetas verdes',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    menus: [
      {
        src: '/media/products/menu-personalizado.webp',
        alt: 'Menú impreso con motivos botánicos sobre un plato blanco',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    scrunchies: [
      {
        src: '/media/products/scrunchie-personalizado.webp',
        alt: 'Scrunchie rosado junto a una tarjeta con forma de anillo',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'mini-champagne': [
      {
        src: '/media/products/mini-champagne-personalizado.webp',
        alt: 'Botellitas con envoltorio rosado y etiquetas de despedida personalizadas',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    conos: [
      {
        src: '/media/products/conos-personalizados.webp',
        alt: 'Conos de papel con iniciales y hojas verdes',
        width: 1600,
        height: 1066,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    latitas: [
      {
        src: '/media/products/latitas-personalizadas.webp',
        alt: 'Latitas redondas con etiquetas personalizadas y una abierta con gomitas',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'bolsitas-de-arroz': [
      {
        src: '/media/products/bolsitas-de-arroz-personalizadas.webp',
        alt: 'Bolsitas transparentes de arroz con lazos y etiquetas redondas',
        width: 1024,
        height: 1024,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'invitaciones-impresas': [
      {
        src: '/media/products/invitaciones-impresas-sellos-azules.webp',
        alt: 'Sobres celestes con cintas blancas y sellos de lacre azul',
        width: 1086,
        height: 1448,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
      {
        src: '/media/products/invitaciones-impresas-sobre-azul.webp',
        alt: 'Invitación floral con una inicial, lazo celeste y sobre azul',
        width: 1023,
        height: 1537,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'invitaciones-digitales-en-formato-imagen': [
      {
        src: '/media/products/invitacion-digital-formato-imagen.webp',
        alt: 'Diseño floral de invitación mostrado en un teléfono junto a su versión impresa',
        width: 994,
        height: 1280,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'bolsitas-con-bombones-de-corazon': [
      {
        src: '/media/products/bolsitas-con-bombones-de-corazon.webp',
        alt: 'Bolsitas transparentes con bombones de corazón plateados y lazos negros',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    chocolatines: [
      {
        src: '/media/products/chocolatines-personalizados.webp',
        alt: 'Chocolatines individuales envueltos en dorado con etiquetas violetas',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'carteles-colgantes': [
      {
        src: '/media/products/cartel-colgante.webp',
        alt: 'Cartel floral con texto de boda colgado de un cordón negro',
        width: 1200,
        height: 1600,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    raspaditas: [
      {
        src: '/media/products/raspaditas-personalizadas.webp',
        alt: 'Tarjetas de diseño estrellado con círculos para raspar',
        width: 900,
        height: 1600,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'tarjetas-con-bombon': [
      {
        src: '/media/products/tarjetas-con-bombon.webp',
        alt: 'Tarjetas de hojas verdes con bombones dorados en forma de corazón',
        width: 1080,
        height: 1350,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'difusores-de-auto': [
      {
        src: '/media/products/difusores-de-auto.webp',
        alt: 'Frascos colgantes con tapas de madera y cordones dorados',
        width: 1086,
        height: 1448,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'carteles-de-bienvenida': [
      {
        src: '/media/products/cartel-de-bienvenida.webp',
        alt: 'Cartel de bienvenida con motivos florales sostenido por una persona',
        width: 1200,
        height: 1600,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    encendedores: [
      {
        src: '/media/products/encendedores-personalizados.webp',
        alt: 'Cinco encendedores blancos personalizados con una inicial y tapas de distintos colores',
        width: 1536,
        height: 1024,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'buzones-de-regalos': [
      {
        src: '/media/products/buzon-de-regalos.webp',
        alt: 'Buzón blanco con lazo negro y un cartel de deseos y regalos',
        width: 1086,
        height: 1448,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'llaveros-destapadores': [
      {
        src: '/media/products/llaveros-destapadores.webp',
        alt: 'Llaveros metálicos personalizados con forma de destapador',
        width: 1024,
        height: 1024,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'pulseras-vip': [
      {
        src: '/media/products/pulseras-vip.webp',
        alt: 'Pulseras blancas numeradas con una inicial impresa',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-008': [
      {
        src: '/media/products/capitan-de-mesa-personalizado.webp',
        alt: 'Tarjetas con instrucciones de Capitán de mesa, una colocada sobre una botella',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-007': [
      {
        src: '/media/products/estrellitas-personalizadas-mariposas.webp',
        alt: 'Estrellitas dispuestas en diagonal con tarjetas de mariposas azules',
        width: 1086,
        height: 1448,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
      {
        src: '/media/products/estrellitas-personalizadas.webp',
        alt: 'Estrellitas con tarjetas que agradecen por iluminar la noche',
        width: 1200,
        height: 1600,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
      {
        src: '/media/products/estrellitas-personalizadas-mariposas-detalle.webp',
        alt: 'Una mano sostiene una estrellita con tarjeta de mariposas azules',
        width: 1086,
        height: 1448,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-014': [
      {
        src: '/media/products/save-the-date-botanico.webp',
        alt: 'Tarjeta Save the date en tono crema con una pequeña ilustración botánica',
        width: 1135,
        height: 1600,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
      {
        src: '/media/products/save-the-date-tipografia-azul.webp',
        alt: 'Diseño Save the date con números azules, mostrado en papel y en un teléfono',
        width: 1080,
        height: 1350,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
      {
        src: '/media/products/save-the-date-tipografia-negra.webp',
        alt: 'Tarjeta Save the date blanca con la fecha en números negros grandes',
        width: 1135,
        height: 1600,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-002': [
      {
        src: '/media/products/kit-de-bano-personalizado.webp',
        alt: 'Bandeja con artículos de baño y etiquetas personalizadas',
        width: 1080,
        height: 1350,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-003': [
      {
        src: '/media/products/vasos-personalizados-con-sorbete.webp',
        alt: 'Vasos blancos con sorbete, nombre y detalles dorados',
        width: 1086,
        height: 1448,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'vasos-personalizados-con-strass': [
      {
        src: '/media/products/vasos-personalizados-con-strass.webp',
        alt: 'Vaso con sorbete cubierto de strass plateado y personalizado con un nombre en rosa',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-005': [
      {
        src: '/media/products/lentes-personalizados.webp',
        alt: 'Lentes negros en forma de corazón con iniciales y mensajes blancos',
        width: 1152,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-006': [
      {
        src: '/media/products/diarios-personalizados-para-xv.webp',
        alt: 'Diarios impresos con diseño de periódico para una fiesta de quince',
        width: 1080,
        height: 1350,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-009': [
      {
        src: '/media/products/difusores-personalizados.webp',
        alt: 'Difusor con iniciales, varillas y una tarjeta de agradecimiento',
        width: 1302,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-010': [
      {
        src: '/media/products/espejito-personalizado.webp',
        alt: 'Espejito redondo rosa con mariposas sostenido en la mano',
        width: 1024,
        height: 1536,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-011': [
      {
        src: '/media/products/carpa-qr.webp',
        alt: 'Dos tarjetas de mesa plegadas con códigos QR y diseño floral azul',
        width: 1197,
        height: 1457,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-012': [
      {
        src: '/media/products/numeros-de-mesa.webp',
        alt: 'Tarjeta plegada con el número cinco y un motivo de hojas',
        width: 1207,
        height: 1213,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
    'P-013': [
      {
        src: '/media/products/invitacion-digital-web.webp',
        alt: 'Invitación web de quince en un teléfono con mariposas y controles de música y desplazamiento',
        width: 1080,
        height: 1350,
        origin: 'lcdd-supplied',
        fit: 'contain',
      },
    ],
  },
  collections: {
    'COL-001': {
      src: '/media/home/inspiration-1-v01.webp',
      alt: 'Inspiración 1',
      width: 1200,
      height: 900,
    },
    'COL-002': {
      src: '/media/home/inspiration-2-v01.webp',
      alt: 'Inspiración 2',
      width: 1200,
      height: 900,
    },
    'COL-003': {
      src: '/media/home/inspiration-3-v01.webp',
      alt: 'Inspiración 3',
      width: 1200,
      height: 900,
    },
    'COL-004': {
      src: '/media/home/inspiration-1-v01.webp',
      alt: 'Inspiración 1',
      width: 1200,
      height: 900,
    },
    'COL-005': {
      src: '/media/home/inspiration-2-v01.webp',
      alt: 'Inspiración 2',
      width: 1200,
      height: 900,
    },
  },
}
