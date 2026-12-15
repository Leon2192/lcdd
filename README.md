# La Casa del Detalle — PY01

Base local de la plataforma web LCDD, orientada a productos personalizados, souvenirs, invitaciones digitales y detalles para eventos. Permite preparar solicitudes de cotización por WhatsApp, sin precios públicos ni pagos.

**V1.0 — Finalización integral local autorizada.** Fase 06 aprobada por Dirección Técnica. Incluye páginas editoriales, recorrido comercial y entrega portable. Textos institucionales, fotografías, logo limpio y definiciones comerciales siguen pendientes; no se autoriza publicación. [Guía breve de recursos](docs/REPLACE_RESOURCES.md) y [estado operativo](docs/LOCAL_V1_SUMMARY.md).

**V1.1 — Interfaz comercial.** El encabezado muestra el carrito y la cantidad de productos distintos seleccionados. Cada alta válida muestra una confirmación durante cinco segundos con acceso a «Armá tu pedido». El acceso flotante abre WhatsApp con un mensaje de consulta preparado. Las fichas conservan una marca discreta en las imágenes ilustrativas y los espacios sin recurso muestran «Sin imagen». Los estados comerciales y el origen de los recursos se conservan en sus registros internos.

**V1.2 — Catálogo y recursos comerciales.** El catálogo operativo tiene 16 productos en cinco categorías. Kits conserva su URL y reúne Kits de baño, Kit antiresaca Bolsa, Pillow y Craft. Las selecciones guardadas de la revisión anterior conservan las líneas válidas y requieren volver a elegir el formato del kit genérico. En Inicio, hasta 767 px, las categorías y los destacados aparecen antes del hero.

En las fichas y el pedido, las cantidades nuevas se eligen en una lista de 10 a 200. Los valores ya guardados siguen disponibles hasta que se cambien. Al abrir una ficha desde el catálogo, la página enfoca el título situado sobre la galería. El formato Bolsa muestra «Sin imagen». Pillow cuenta con su propia imagen entregada por LCDD.

**V1.3 — Inicio mobile y navegación.** Inicio mobile abre con una franja comercial y dos banners locales antes de las categorías. Los banners y las imágenes actuales entregadas por LCDD se muestran públicamente. Las ilustraciones anteriores muestran «Sin imagen». La franja y el carrusel se pueden pausar y respetan la preferencia de movimiento reducido. La configuración local de Vercel permite acceder a rutas internas y reserva las rutas de archivos para sus recursos. El historial recupera el desplazamiento al usar Atrás o Adelante.

**V1.4 — Imágenes de categorías.** Las cinco categorías de Inicio muestran los WebP entregados por LCDD. Invitaciones digitales y Save the date comparten el mismo archivo. Las ilustraciones anteriores se preservan como recursos de trabajo fuera del build público. Inicio de escritorio reutiliza los dos banners en el hero y omite los bloques de presentación que esperan recursos gráficos.

**V2.0 — Mapa integral de productos y servicios.** La fuente operativa contiene nueve categorías, 51 productos físicos y cuatro servicios digitales. Libro de firmas, Fotolibro y Buzón de regalo pertenecen a Decoración y complementos. Buzón de regalo admite cotizaciones de 1 a 10 unidades. Los kits antiresaca Bolsa, Pillow y Kraft se muestran como productos independientes. Las páginas de categoría muestran el listado completo. Papelería completa abre una consulta personalizada. Vasos personalizados agrupa las fichas de vinilo y strass. Vinilo conserva su identificador, su URL y su foto. Strass tiene su propia foto.

Las fichas con varias fotos muestran miniaturas seleccionables y un indicador de la foto activa debajo de la imagen principal. Save the date y Estrellitas tienen tres fotos cada una. Invitaciones impresas tiene dos.

## Entorno

Windows + WSL2, Ubuntu 24.04, Node 24, npm 11 y VS Code. Trabajar desde `~/projects/lcdd-web` en Ubuntu. `engines` exige Node 24/npm 11.

## Instalación y uso local

```bash
nvm use 24
npm ci
npm run dev
```

Las 29 dependencias directas están instaladas y el lockfile está sincronizado. `npm ci` permite reinstalar las versiones registradas en un entorno con acceso a npm o caché suficiente; se verificó una instalación limpia offline con la caché existente durante el cierre V1.0.

Vite informa la dirección local de desarrollo. `npm run preview` sirve exclusivamente para revisar localmente el resultado de `npm run build`.

## Comandos

| Comando                | Función                                             |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`          | Desarrollo local                                    |
| `npm run typecheck`    | Comprobación de tipos de aplicación y configuración |
| `npm run build`        | TypeScript y compilación Vite en `dist/`            |
| `npm run lint`         | ESLint, sin advertencias permitidas                 |
| `npm test`             | Pruebas en una ejecución                            |
| `npm run test:watch`   | Pruebas durante desarrollo                          |
| `npm run format`       | Formatear con Prettier                              |
| `npm run format:check` | Verificar formato                                   |
| `npm run check`        | Formato, lint, pruebas y build                      |

Ejecutar `npm run check` para comprobar formato, lint, pruebas y build. El sandbox del agente rechaza sockets locales con `listen EPERM`. Fase 01 fue validada externamente; los cambios de Fase 06 y la validación completa requieren revisión manual en Chrome Windows. Chromium disponible no inicia por falta de libnspr4.so. Fase 06 no repitió intentos de servidor/Chromium; revisión externa de cambios según FINAL_QA_CHECKLIST.

## SEO e indexación

El build local y los previews mantienen `noindex` y el bloqueo de rastreo. El build de producción de Vercel genera HTML por página comercial, URL canónica, metadatos sociales, datos estructurados y `sitemap.xml` cuando la publicación se habilita explícitamente con `LCDD_SEO_INDEXABLE=true` en el entorno Production. Requiere `VERCEL_ENV=production`. El carrito, los errores y las rutas anteriores reciben el HTML de respaldo con `noindex`. El catálogo operativo alimenta el listado de categorías y fichas del sitemap.

Para verificar el modo de publicación en local, ejecutar `VERCEL_ENV=production LCDD_SEO_INDEXABLE=true npm run build` y revisar `dist/`. Un build normal regenera la salida protegida. Esta prueba no publica ni registra el sitio en servicios externos.

## Google Analytics 4

GA4 está pausado en la aplicación pública. Se retiró el control de medición del pie y el layout dejó de montar la integración. La etiqueta queda fuera del build público incluso con `VITE_GA4_ENABLED=true`. El código de la etiqueta oficial `gtag.js`, la medición mediante React Router, el ID `G-BYSWGEHJZ5` y sus pruebas se conservan en `src/features/analytics/`.

### Referencia para una eventual reactivación

La variable de producción se aplica cuando la integración vuelve a montarse. La configuración conservada excluye desarrollo local y vistas previas, y requiere una elección explícita antes de cargar la etiqueta.

1. En **Administrar → Flujos de datos**, abrir el flujo web `G-BYSWGEHJZ5` y desactivar **Medición mejorada**. React Router genera las vistas manualmente. La medición mejorada puede emitir vistas extra al cambiar el historial y leer enlaces completos de salida, incluidos enlaces de WhatsApp con el mensaje del pedido. [Documentación de vistas de GA4](https://developers.google.com/analytics/devguides/collection/ga4/views) y [eventos de Medición mejorada](https://support.google.com/analytics/answer/9216061).
2. Confirmar que la etiqueta tenga desactivada la **recopilación de datos proporcionados por usuarios**, que no tenga otros destinos enlazados para esta medición y que el flujo tenga activada la ocultación de correos electrónicos. [Ajustes de la etiqueta](https://support.google.com/analytics/answer/12131703) y [ocultación de datos](https://support.google.com/analytics/answer/13544947).
3. Una vez restablecida la integración y configurado el flujo, definir `VITE_GA4_ENABLED=true` en el entorno **Production** de Vercel e incluirlo en el build.
4. Tras publicar, abrir el dominio oficial en un navegador limpio y comprobar en Red que no se solicita `gtag.js` hasta aceptar. Con Tag Assistant o DebugView, comprobar un `page_view` al aceptar, otro al ir al catálogo y uno al usar Atrás. Cambiar el filtro de búsqueda en la misma pantalla no debe generar otra vista. Volver a rechazar y comprobar que la navegación deja de emitir eventos.
5. Revisar en una vista de prueba los parámetros de cada evento. La aplicación usa rutas públicas con título de catálogo, origen del referrer externo y dos parámetros de adquisición con valores predefinidos. Conservar `utm_source` y `utm_medium` de ese conjunto permite atribuir entradas como `?utm_source=instagram&utm_medium=social`. La aplicación excluye textos libres de etiquetas UTM, parámetros de búsqueda, fragmentos, rutas desconocidas, contenido del carrito, mensajes de WhatsApp y datos de formularios. GA4 procesa el identificador de medición del navegador tras el consentimiento.

## Arquitectura y alcance

Arquitectura Feature-Based, TypeScript estricto y alias `@/`. [Decisiones y estructura](docs/arquitectura.md). Los datos institucionales están centralizados en `src/config/site.ts`; navegación en `src/config/navigation.ts`.

Hay Home completa en `/`, catálogo funcional, nueve categorías y 55 fichas, layout compartido, páginas completas de Inspiración, Nosotros y Profesionales con contenido editorial identificado como propuesta, pedido persistido y formulario de cotización y recuperación 404. Las imágenes sin recurso aprobado usan el placeholder «Sin imagen».

React Router, Tailwind, Vitest, Testing Library y Prettier están instalados y configurados. La base de Fase 02 aporta 18 componentes UI y tokens. Fase 03 agrega Home modular, carrusel horizontal y pruebas de estructura y comportamiento. Fase 05 agrega Zustand, LocalStorage, React Hook Form y Zod: pedido, formulario candidato y mensaje revisable. TypeScript y npm run check satisfactorios, 220 pruebas; ver informe de Fase 06.

No se usan Git, servicios de backend, autenticación, pagos, checkout, hosting ni despliegues. Se encontró un directorio `.git` vacío y de solo lectura, sin metadatos de repositorio; no se modificó. No se puede declarar ausencia física absoluta de `.git`.

## Entrega local V1.0

Extraer `LCDD_Web_V1.0.zip`, abrir la carpeta `lcdd-web` en WSL y ejecutar `nvm use 24`, `npm ci`, `npm run dev`. Se usa Node 24 con npm 11. La instalación genera `node_modules` y la compilación genera `dist`. `npm run check` informa tiempos por control y comprueba el catálogo y TypeScript dentro del build.

Para reemplazar imágenes y textos consultar [guía breve](docs/REPLACE_RESOURCES.md) y [25 piezas esperados](pending-assets/EXPECTED_FILES.csv). Los informes anteriores registran estados históricos; la autorización actual permite este cierre y su ZIP, sin habilitar publicación.

## Demo visual de desarrollo

Con `npm run dev`, abrir **`/__dev/design-system`**. No aparece en navegación comercial y se elimina del bundle de producción. Muestra paleta, familias/fallbacks, controles, estados, tarjetas, carrusel y overlays. Las fotografías son placeholders explícitos. No es una Home ni un catálogo operativo.

Documentos: [sistema de diseño](docs/DESIGN_SYSTEM.md), [decisiones](docs/DESIGN_DECISIONS.md), [inventario](docs/ASSET_INVENTORY.md) y [pendientes](docs/PENDING_ITEMS.md). Los 47 originales de Marketing y dos archivos oficiales de Productos se preservan íntegros en `docs/handoff/`. Prettier excluye esa entrega para conservar hashes.

Cormorant Garamond Variable y DM Sans Variable 5.3.0 se distribuyen localmente con normal/italic y licencias OFL verificadas; el build incluye cuatro WOFF2 Latin, sin servicios externos. El PNG original se preserva, pero ya no se renderiza: Brand utiliza temporalmente el nombre institucional en texto. El glyph legítimo de WhatsApp procede de Font Awesome Free Brands 7.3.1 y conserva atribución CC BY 4.0 en public/licenses. El contacto WhatsApp muestra el número local en un diálogo; el enlace internacional está activo tras verificación manual del propietario, reportada en Fase 05.1.

## Home y revisión manual

La Home reproduce la estructura de UI-01 con Hero, propuesta de valor, nueve categorías oficiales, destacados, inspiración, Nosotros, Profesionales, cómo funciona, eventos mobile, CTAs, contacto y footer. Las imágenes actuales se sirven desde recursos locales y sus orígenes se registran en `src/config/image-attribution.ts`. Los espacios sin recurso muestran «Sin imagen».

La selección de demostración está centralizada en `src/features/home/home-content.ts`. Las identidades proceden de Productos y se verifican contra su JSON oficial. Tarjetas QR y Carpa QR corresponden a P-011. Álbum QR se cotiza como servicio independiente. Los enlaces de productos y categorías llegan al catálogo funcional de Fase 04. Los CTA de pedido llevan a la selección funcional de Fase 05.

Para revisar, ejecutar Vite localmente y abrir `/` en Chrome de Windows a 320, 360, 390, 768, 1024, 1280, 1440 y 1920 px. No se ha certificado fidelidad visual desde el sandbox. El procedimiento y los resultados reales están en HOME_VISUAL_VALIDATION.md y PHASE_03_REPORT.md. No dedicar más tiempo a restricciones de Chromium que no afectan la aplicación.

## Actualización del catálogo oficial

`npm run catalog:sync` genera la fuente de ejecución desde `docs/catalog/PY01_catalogo_operativo_v2.0.json`. Los documentos originales de `docs/handoff/` se conservan como referencia histórica. `npm run catalog:check` verifica sincronización y se ejecuta en typecheck/build/check. Catálogo: `/catalogo`; categorías: `/catalogo/categoria/:categorySlug`; fichas: `/catalogo/producto/:productSlug`. Los ID anteriores redirigen a slugs legibles. Todos los datos comerciales pendientes conservan su estado; la vista local no aprueba publicación. Pedido, formulario y copia del mensaje están implementados; la apertura de WhatsApp está activa con el número internacional autorizado.

## Pedido y cotización local

Desde una ficha, elegí una cantidad para los productos físicos o agregá un servicio digital. `/arma-tu-pedido` permite editar cantidades, cambiar variantes de productos que admiten elección, quitar líneas y vaciar. Las presentaciones de kits antiresaca se mantienen fijas. **Cotizar mi pedido** abre la conversación con la selección actual. Los datos del evento se pueden completar en el mismo pedido y son opcionales. La ruta anterior `/cotizacion` lleva al pedido.

Solo se persisten IDs, cantidades, presentaciones y metadatos de versión en `lcdd:order`. La migración V3 vincula las selecciones anteriores de Bolsa, Pillow y Craft con sus fichas independientes y conserva las cantidades. Si un kit guardado carece de formato, el carrito informa la cantidad anterior y pide elegir un producto. Los datos del evento quedan en memoria mientras se usa el formulario. Capitán de mesa (P-008), Carpa QR (P-011) y Números de mesa (P-012) se agregan con una cantidad explícita y conservan la consulta directa. Repetir un producto no suma cantidades. Nuevas bibliotecas: Zustand 5.1.0, React Hook Form 7.92.0 y Zod 4.6.7, instaladas por el usuario y verificadas con el lockfile.

## Optimización 05.1

El propietario confirmó manualmente que 5491135939460 abre la conversación LCDD. **Cotizar mi pedido** abre la conversación con el texto preparado en la pestaña actual. El usuario decide enviar desde WhatsApp y el pedido se conserva. La consulta directa de una ficha mantiene su diálogo con mensaje contextualizado y opción de copia.

Revisión con desplazamiento/foco y reduced-motion, retorno a edición, resumen de fecha DD/MM/AAAA y relacionados en pista horizontal accesible. Tipo de evento con selector opcional: Fiesta de XV, Casamiento, Cumpleaños y Otro, aprobados posteriormente por el propietario; sin selección por defecto. Los demás campos mantienen su obligatoriedad. No se persistieron datos personales ni se incorporaron dependencias.

El desplegable de tipo de evento usa una lista contenida al ancho del formulario para evitar el popup nativo desbordado observado en Chrome Windows a 360 px. Mantiene las opciones aprobadas, el campo opcional, teclado y foco. Ver QUOTATION_IMPLEMENTATION para detalles y revalidación visual pendiente.

## Calidad y preparación local — Fase 06

Metadatos por ruta, noindex/robots y fallback de errores, mejoras de foco/recuperación/anuncios, React-vendor separado y registro local de imágenes aprobado. El mayor chunk baja de ~502 a ~288 kB; los bytes iniciales totales no se reducen. No se midieron Lighthouse ni Core Web Vitals. Auditoría npm externa del propietario: 0 vulnerabilidades conocidas en su informe; agente bloqueado por DNS. Sin dependencias nuevas.

Vite/preview se limitan a 127.0.0.1; Vite bloquea docs/handoff y carpetas sensibles: respuesta 403 comprobada en su middleware real; la comprobación por puerto queda pendiente en WSL. /inspiracion, /nosotros y /profesionales están implementadas. La interfaz comercial omite los estados internos de textos y colecciones. Noindex no es control de acceso. Toda publicación requiere decisión independiente; el cierre V1.0 autoriza el ZIP local.

## Cierre definitivo V1.0 — recursos ilustrativos

19 imágenes locales incorporadas (Home, tres inspiración, cuatro categorías y 11 productos), identificadas visiblemente como ilustraciones generadas con IA, no fotografías reales de LCDD. Categoría Experiencias y detalles para eventos, Estrellitas, Capitán de mesa y Save the date conservan placeholders. Logo textual y favicon tipográfico provisional. Registro de imágenes en src/config/media.ts; atribución IA en src/config/image-attribution.ts. No se modificaron catálogo ni reglas comerciales.

Para una publicación futura consultar [configuración breve](docs/DEPLOYMENT_NOTES.md). No se realizó despliegue ni se autorizó indexación.

Validación del cierre definitivo: npm run check ejecutado una vez; formato/ESLint satisfactorios y 243/245 pruebas aprobadas inicialmente. Dos expectativas anteriores a la incorporación de imágenes se actualizaron; repetición selectiva: 44/44 casos satisfactorios. Cobertura comprobada de 245 casos entre ambas ejecuciones. Catálogo/TypeScript/build posteriores satisfactorios. Las 19 imágenes decodifican, sus 26 referencias existen y los archivos se conservan íntegros en dist. No se realizó despliegue.
