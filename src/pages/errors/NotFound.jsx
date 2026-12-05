import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="error-screen">
      <div className="error-panel">
        <span className="eyebrow">404 · Page not found</span>
        <h1>This page is off the map.</h1>
        <p>The address may be incorrect, or the page may have moved.</p>
        <Link className="button button--primary" to="/">Return home</Link>
      </div>
    </main>
  )
}
