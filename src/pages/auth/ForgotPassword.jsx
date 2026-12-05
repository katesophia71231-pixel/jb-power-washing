import { useState } from "react";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <section className="auth-card">
      <Link to="/login" className="auth-back-link">
        ← Back to sign in
      </Link>

      <div className="auth-icon">↗</div>

      <div className="auth-card-heading">
        <span className="auth-eyebrow">ACCOUNT RECOVERY</span>
        <h2>Forgot your password?</h2>
        <p>
          Enter the email address associated with your account. We'll prepare
          the next step for password recovery.
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-label" htmlFor="forgot-email">
          Email address
        </label>
        <input
          id="forgot-email"
          className="auth-input"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <button className="auth-submit" type="submit">
          Continue <span aria-hidden="true">→</span>
        </button>
      </form>

      {submitted && (
        <div className="auth-notice" role="status">
          The recovery form is working, but email delivery is not connected. No
          reset email has been sent.
        </div>
      )}

      <p className="auth-switch">
        Remember your password? <Link to="/login">Return to sign in</Link>
      </p>

      <p className="auth-help">
        Need assistance? <a href="tel:+14129735920">Call 412-973-5920</a>
      </p>
    </section>
  );
}
