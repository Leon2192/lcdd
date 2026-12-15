import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { build } from 'vite'

const output = 'dist'
const template = await readFile(join(output, 'index.html'), 'utf8')
const publicBuild =
  process.env.VERCEL_ENV === 'production' &&
  process.env.LCDD_SEO_INDEXABLE === 'true'
const shell = publicBuild
  ? template.replace('<html ', '<html data-seo="public" ')
  : template
await writeFile(join(output, 'spa-fallback.html'), shell)
if (!publicBuild) process.exit(0)

const serverOutput = 'node_modules/.tmp/lcdd-prerender'
await build({
  build: {
    ssr: 'src/app/prerender.tsx',
    outDir: serverOutput,
    emptyOutDir: true,
    copyPublicDir: false,
    manifest: false,
    rolldownOptions: { output: { entryFileNames: 'prerender.js' } },
  },
})
const {
  getCanonicalUrl,
  getPageMetadata,
  getStructuredData,
  indexablePaths,
  prerender,
  seoOrigin,
} = await import(`../${serverOutput}/prerender.js`)

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escape = (value) => value.replace(/[&<>"]/g, (char) => entities[char])

const sitemap = []
for (const path of indexablePaths) {
  const url = getCanonicalUrl(path)
  const { title, description } = getPageMetadata(path)
  const structuredData = getStructuredData(path)
  const schema = structuredData
    ? `<script id="lcdd-structured-data" type="application/ld+json">${JSON.stringify(structuredData).replaceAll('<', '\\u003c')}</script>`
    : ''
  const head = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    '<meta name="robots" content="index, follow">',
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:url" content="${escape(url)}">`,
    `<meta name="twitter:title" content="${escape(title)}">`,
    `<meta name="twitter:description" content="${escape(description)}">`,
    `<link rel="canonical" href="${escape(url)}">`,
    schema,
  ].join('\n    ')
  const body = await prerender(path)
  const html = shell
    .replace(/<title>[^<]*<\/title>/, '')
    .replace(
      /<meta\s+(?:name|property)="(?:description|robots|og:title|og:description|twitter:title)"\s+content="[^"]*"\s*\/?>/g,
      '',
    )
    .replace('</head>', () => `${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
  const file = join(
    output,
    path === '/' ? 'index.html' : `${path.slice(1)}.html`,
  )
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
  sitemap.push(`  <url><loc>${escape(url)}</loc></url>`)
}

await writeFile(
  join(output, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.join('\n')}\n</urlset>\n`,
)
await writeFile(
  join(output, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${seoOrigin}/sitemap.xml\n`,
)
console.log(`SEO: ${sitemap.length} páginas comerciales prerenderizadas.`)
