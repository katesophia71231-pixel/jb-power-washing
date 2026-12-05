import { Link } from 'react-router-dom'

export default function AccessDenied() {
  return <main className="error-screen"><div className="error-panel"><span className="eyebrow">ACCESS RESTRICTED</span><h1>You don't have access to this page.</h1><p>If you believe this is a mistake, contact the business owner.</p><Link className="button button--primary" to="/">Return to website</Link></div></main>
}
