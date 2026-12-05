export default function PagePlaceholder({ title, description = 'This area is part of the JB’s Power Washing platform and will be implemented in a later development phase.', eyebrow = 'COMING NEXT' }) {
  return (
    <section className="page-placeholder">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
      <div className="placeholder-note"><span className="placeholder-note__icon">✦</span><span>This page is connected to the application foundation. Its real functionality is not implemented yet.</span></div>
    </section>
  )
}
