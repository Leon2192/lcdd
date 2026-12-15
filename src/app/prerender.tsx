import { renderToString } from 'react-dom/server'
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from 'react-router'
import { routes } from '@/routes/routes'
import { seoOrigin } from '@/config/seo'

export {
  getCanonicalUrl,
  getPageMetadata,
  getStructuredData,
  indexablePaths,
  seoOrigin,
} from '@/config/seo'

const handler = createStaticHandler(routes)

export async function prerender(path: string) {
  const context = await handler.query(new Request(new URL(path, seoOrigin)))
  if (context instanceof Response || context.statusCode !== 200)
    throw new Error(`No se pudo prerenderizar ${path}`)
  const router = createStaticRouter(handler.dataRoutes, context)
  return renderToString(
    <StaticRouterProvider router={router} context={context} hydrate={false} />,
  )
}
