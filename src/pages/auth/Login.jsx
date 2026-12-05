import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const location = useLocation();

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <section className="auth-card">
      <div className="auth-card-heading">
        <span className="auth-eyebrow">CUSTOMER ACCOUNT</span>
        <h2>Welcome back</h2>
        <p>Sign in to access your JB's Power Washing account.</p>
      </div>

      {location.state?.from && (
        <div className="auth-notice">
          Sign in will be required to access that page once authentication is
          connected.
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-label" htmlFor="login-email">
          Email address
        </label>
        <input
          id="login-email"
          className="auth-input"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <div className="auth-label-row">
          <label className="auth-label" htmlFor="login-password">
            Password
          </label>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <div className="auth-password-wrap">
          <input
            id="login-password"
            className="auth-input"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <button
            className="auth-password-toggle"
            type="button"
            onClick={() => setShowPassword((value) => !value)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <label className="auth-checkbox">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          <span>Remember me on this device</span>
        </label>

        <button className="auth-submit" type="submit">
          Sign in <span aria-hidden="true">→</span>
        </button>

        {submitted && (
          <div className="auth-notice" role="status">
            The sign-in interface is ready, but account authentication is not
            connected yet. No sign-in has taken place.
          </div>
        )}
      </form>

      <div className="auth-divider">
        <span>NEW TO JB'S?</span>
      </div>

      <p className="auth-switch">
        Don't have an account? <Link to="/register">Create an account</Link>
      </p>

      <p className="auth-help">
        Need assistance? <a href="tel:+14129735920">Call 412-973-5920</a>
      </p>
    </section>
  );
}
