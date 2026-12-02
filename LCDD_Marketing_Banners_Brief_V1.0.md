# LCDD · Brief de Marketing para los banners del Home · V1.0

## Encargo

Diseñen y produzcan dos banners comerciales para el inicio de La Casa del Detalle. Cada concepto tendrá un encuadre mobile y otro para tablet y desktop. La entrega final incluye cuatro imágenes listas para integrar y los textos comerciales por separado.

En pocos segundos, una persona debe poder reconocer qué ofrecemos, imaginar los productos en su celebración y saber cómo seguir. El primer banner debe impulsar la exploración del catálogo y el segundo generar consultas sobre combinaciones de productos. Diseñen primero para un teléfono de 320 px de ancho y consideren la llegada desde Instagram, donde el visitante puede no conocer la marca.

## Conceptos comerciales

| Banner                                     | Objetivo                                                                                     | Dirección inicial                                                                                                                                                                                                                               | Acción esperada                                                                                         |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 01 · Productos personalizados para eventos | Mostrar la variedad de detalles personalizados y despertar interés por el catálogo.          | Elijan dos o tres productos reconocibles y hagan visible una muestra de personalización. Por ejemplo, vasos y abanicos personalizados, si disponen de recursos aprobados que los representen con claridad.                                      | Abrir el catálogo en `/catalogo`.                                                                       |
| 02 · Combos y soluciones para eventos      | Mostrar cómo distintos detalles pueden combinarse para una celebración y abrir una consulta. | Armen una escena que relacione productos complementarios. Por ejemplo, números de mesa y vasos personalizados dentro de una misma ambientación. Presenten la composición como posibilidad y sujeten cualquier condición comercial a aprobación. | Abrir el WhatsApp oficial mediante el enlace de la plataforma. Propongan también el mensaje prellenado. |

Estas direcciones sirven como punto de partida. Marketing define el concepto final, los productos, el titular, el texto secundario cuando aporte información y el CTA de cada banner. Cada placa debe comunicar una idea completa por sí sola, porque el visitante puede ver cualquiera de las dos.

Prioricen fotografías o recursos aprobados que representen productos reales del catálogo. Los productos tienen que distinguirse en una pantalla chica, incluso con la interfaz superpuesta. Muestren la personalización mediante detalles que se reconozcan a esa escala. Descuentos, precios, plazos, beneficios, contenidos de combos y otras condiciones comerciales requieren aprobación previa.

## Dirección visual y editorial

- Editorial Boutique, cálida, elegante y contemporánea. Busquen una composición con jerarquía clara y suficiente presencia de producto para entender la oferta de un vistazo.
- Usen como referencia el crema cálido `#FAF8F5`, la arena `#EDE3D7`, el azul petróleo `#315C5D` y el marrón editorial `#60432E`. Integren los colores propios de los productos.
- Redacten en español de Argentina, con un tono cercano y comercial. Propongan un titular breve que pueda leerse en dos líneas en un teléfono habitual, una frase secundaria opcional y un CTA corto con un verbo claro. Prueben los cortes de línea a 320 px.
- El sitio renderiza los titulares en Cormorant Garamond Variable y los textos y botones en DM Sans Variable. En mobile el titular actual tiene un ancho máximo de `19ch`, equivalente a 19 veces el ancho del cero de su fuente y usa un tamaño de 28 a 38 px. El texto secundario tiene un ancho máximo de `32ch`. El texto secundario y el CTA usan 14 px. En tablet y desktop los tamaños actuales son de 40 a 64 px para el titular y 16 px para el texto secundario y el CTA.
- Entreguen imágenes limpias. Titular, texto secundario, CTA, gradiente, indicadores, controles de reproducción y franja comercial se integran mediante código. La personalización visible sobre los productos puede formar parte de la fotografía si está aprobada para difusión.

## Cómo se muestra el slider hoy

El Home usa el componente `HomeBanners`, que configura las dos placas del componente reutilizable `CommercialSlider`. Los recursos actuales están en `public/media/home/` y se registran centralmente en `src/config/media.ts`. Ambos WebP fueron provistos por LCDD y están registrados internamente como ilustrativos.

| Placa actual                     | Archivo                | Dimensiones y peso de origen   | Encuadre CSS actual                                 |
| -------------------------------- | ---------------------- | ------------------------------ | --------------------------------------------------- |
| Los detalles hacen la diferencia | `banner-detalles.webp` | 1050 × 1400 px · 3:4 · 129 KiB | `object-fit: cover` · `object-position: center 60%` |
| Combos para tu evento            | `banner-combos.webp`   | 1050 × 1400 px · 3:4 · 89 KiB  | `object-fit: cover` · `object-position: center 68%` |

El banner 01 muestra «Detalles personalizados para momentos inolvidables.» y el botón «Explorá el catálogo». El banner 02 muestra «Combiná tus detalles favoritos y armá algo único.» y el botón «Consultanos por nuestros combos». Todo ese contenido vive en el HTML y sirve de referencia para proponer los textos nuevos.

Los dos recursos actuales se reutilizan a todos los anchos. En el relevamiento se recortaron arriba y abajo sin deformarse. A 390 px se conservó aproximadamente el tramo vertical 29–81 % de la placa 01 y 32–85 % de la placa 02. A 767 px se conservó 43–71 % y 49–77 %, respectivamente. Los porcentajes se miden desde el borde superior de la imagen original.

**Mobile, por debajo de 48 rem (768 px con el tamaño raíz habitual).** La imagen ocupa todo el fondo de la placa. El texto HTML y el CTA se alinean arriba a la izquierda, con 18 px desde el borde superior y un margen horizontal habitual de 12 a 16 px, sujeto al área segura del dispositivo. Con los textos actuales el borde inferior del CTA cae entre 152 y 209 px desde arriba, según la placa y el ancho. Un gradiente crema casi opaco en la parte superior se mantiene claro hasta cerca del 45 % de la altura y se desvanece hacia el borde inferior. La altura mínima de la placa va de 256 a 292 px bajo el escalado base y puede crecer con texto o zoom. Justo antes del slider va la franja azul petróleo de 36 px con texto blanco y desplazamiento horizontal continuo de 22 segundos por ciclo. Su mensaje es «Tenemos combos perfectos para tu evento ✦». Tiene un control de pausa y queda estática con la preferencia de movimiento reducido. Después del slider aparece «Explorá por categoría».

**Tablet y desktop, desde 48 rem.** La mitad izquierda de la placa se dedica al texto y al CTA sobre fondo arena. La imagen ocupa la mitad derecha, sin gradiente. La placa mide hasta 1280 px de ancho y 448 px de altura con el contenido actual. Hay márgenes laterales de 24 px desde el breakpoint de tablet y de 48 px en desktop amplio. Se mantiene la composición del Home de escritorio, con el slider debajo del header y sin la franja animada mobile.

| Ventana de prueba | Placa visible, ancho × alto CSS | Área de imagen, ancho × alto CSS |
| ----------------- | ------------------------------- | -------------------------------- |
| 320 px            | 320 × 256                       | 320 × 256                        |
| 375 px            | 375 × 262,5                     | 375 × 262,5                      |
| 390 px            | 390 × 273                       | 390 × 273                        |
| 430 px            | 430 × 292                       | 430 × 292                        |
| 600 px            | 600 × 292                       | 600 × 292                        |
| 767 px            | 767 × 292                       | 767 × 292                        |
| 768 px            | 705 × 336                       | 352,5 × 336                      |
| 820 px            | 757 × 336                       | 378,5 × 336                      |
| 1024 px           | 961 × 336                       | 480,5 × 336                      |
| 1280 px           | 1217 × 410                      | 608,5 × 410                      |
| 1440 px           | 1280 × 448                      | 640 × 448                        |
| 1920 px           | 1280 × 448                      | 640 × 448                        |

Medidas observadas en Chromium sobre la compilación local con los textos actuales y escala base. En tablet y desktop el ancho útil incluye el efecto de la barra de scroll del navegador. Las cifras corresponden a la placa sin contar los 44 px de la fila de controles, que se ubica por debajo de la imagen. El área de imagen va de 1,25:1 en un teléfono de 320 px a 2,63:1 justo antes de 768 px. A partir de ese corte, el panel de imagen baja a aproximadamente 1,05:1 y llega a alrededor de 1,43:1 a 1440 px.

El slider rota cada seis segundos con un fundido de 400 ms. Permite navegar con gestos, flechas del teclado e indicadores y ofrece un control de pausa y reproducción. El avance se pausa al interactuar con la placa o elegir un indicador y la preferencia de movimiento reducido desactiva el avance automático y el fundido. La franja mobile se anima independientemente del slider y tiene su propio control. La primera imagen tiene prioridad de carga alta y la segunda, baja.

## Archivos de entrega

Las siguientes dimensiones y presupuestos son los recomendados para los nuevos recursos. Dos encuadres por concepto permiten dejar espacio para el texto superpuesto en mobile y aprovechar todo el panel de imagen en tablet y desktop.

| Archivo                                 | Ventana de uso   | Lienzo              | Peso objetivo | Peso máximo por archivo |
| --------------------------------------- | ---------------- | ------------------- | ------------- | ----------------------- |
| `banner-01-personalizados-mobile.webp`  | Menor que 48 rem | 1200 × 900 px · 4:3 | 75–95 KiB     | 110 KiB (112 640 bytes) |
| `banner-01-personalizados-desktop.webp` | Desde 48 rem     | 1280 × 960 px · 4:3 | 95–120 KiB    | 140 KiB (143 360 bytes) |
| `banner-02-combos-mobile.webp`          | Menor que 48 rem | 1200 × 900 px · 4:3 | 75–95 KiB     | 110 KiB (112 640 bytes) |
| `banner-02-combos-desktop.webp`         | Desde 48 rem     | 1280 × 960 px · 4:3 | 95–120 KiB    | 140 KiB (143 360 bytes) |

Exporten WebP estático en sRGB, de 8 bits por canal y con fondo opaco. El requisito de resolución está expresado en píxeles. Los ppp de impresión no afectan a la presentación en pantalla. Los 1200 px dan margen de nitidez en teléfonos de alta densidad y alcanzan los anchos del layout mobile. Los 1280 px de la versión desktop cubren dos veces los 640 px de ancho máximo del panel de imagen. Controlen de cerca la nitidez de los detalles y el bandeado en superficies claras al comprimir.

## Márgenes de seguridad y ubicación del producto

Las coordenadas parten de la esquina superior izquierda de cada archivo. Las zonas se calcularon redondeando hacia adentro la parte que sigue visible en las ventanas medidas, con `cover` y las posiciones vigentes de las dos placas. Son guías de composición. La revisión de las piezas terminadas se hace con el texto y el CTA integrados.

| Versión                          | Zona segura para elementos reconocibles             | Composición recomendada                                                                                                                                                                                                                                 |
| -------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mobile · 1200 × 900 px           | X 5–95 % · Y 35–79 % (X 60–1140 px · Y 315–711 px)  | Ubiquen el foco del producto hacia abajo y a la derecha, alrededor de X 60–90 % · Y 65–77 % (X 720–1080 px · Y 585–693 px). Dejen el sector superior y especialmente el superior izquierdo con baja densidad visual para el título, la bajada y el CTA. |
| Tablet y desktop · 1280 × 960 px | X 12–88 % · Y 10–90 % (X 154–1126 px · Y 96–864 px) | Centren el producto o conjunto principal y distribuyan el resto de la escena alrededor. El archivo completo llena el panel derecho de la placa. El sitio agrega a su izquierda el panel de texto.                                                       |

- **Mobile.** En teléfonos angostos, el recorte puede quitar ambos laterales. Cerca de 768 px se recortan más el extremo superior y el inferior. Coloquen en esas zonas solo fondo o elementos prescindibles. El gradiente también puede ocultar contraste y detalles en el área de texto.
- **Tablet y desktop.** Cerca de 768 px, el panel casi cuadrado recorta los laterales de la imagen 4:3. En el panel más ancho vuelve el recorte vertical. Mantengan caras del producto, bordes reconocibles y personalizaciones clave dentro del margen seguro.
- **Texto sobre la imagen.** Prueben la redacción final con el gradiente y el botón reales o en una maqueta que reproduzca su encuadre. Si hay conflicto a 320 px, ajusten la ubicación del producto o condensen el texto conservando su sentido comercial. Revisen la legibilidad y el contraste con superficies claras y oscuras.

## Qué debe entregar Marketing

1. **Dos conceptos aprobables.** Para cada uno, indiquen la audiencia, la idea que debe entenderse en pocos segundos, el objetivo comercial, la justificación creativa y los productos protagonistas.
2. **Textos finales por separado.** Titular, texto secundario si aporta información, CTA y destino. Para el segundo banner, incluyan una propuesta de mensaje prellenado para WhatsApp de acuerdo con el concepto aprobado.
3. **Cuatro WebP individuales.** Entreguen los archivos efectivos con los nombres, dimensiones y límites de peso especificados. Indiquen el origen y el permiso de uso de los recursos representados.
4. **Indicaciones para Tecnología.** Para cada archivo, informen su peso, punto focal en porcentajes X/Y, encuadre preferido y detalles que deben conservarse. Si la imagen comunica información relevante que no está en el texto HTML, incluyan una propuesta breve de texto alternativo. Para imágenes complementarias cuyo mensaje ya esté en el HTML, se conserva el atributo alternativo vacío.
5. **Vistas de control.** Presenten pruebas de composición a 320, 390, 430, 767, 768 y 1440 px. Incluyan el titular, el CTA y el recorte previsto en cada vista. Verifiquen que ambas placas comuniquen la oferta, que el producto principal se reconozca y que el botón sea legible en la primera vista de un teléfono habitual. Estas vistas acompañan a los archivos de producción como referencia de integración.

Tecnología seleccionará la versión por viewport en cada placa mediante `<picture>` con el corte de 48 rem. Se mantendrán el contenido y los enlaces como HTML, la prioridad de carga de la primera placa, el espacio reservado antes de cargar las imágenes, el contraste de los controles y el comportamiento con teclado y movimiento reducido. Cada placa cargará el recurso correspondiente a la ventana.
