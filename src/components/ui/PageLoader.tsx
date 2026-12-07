export function PageLoader() {
  return (
    <div className="page-loader" role="status">
      <span className="page-loader-ring" aria-hidden="true" />
      <span className="sr-only">Cargando la página…</span>
    </div>
  )
}
