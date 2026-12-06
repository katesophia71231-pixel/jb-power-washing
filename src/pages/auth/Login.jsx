import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../app/providers/AuthProvider.jsx";
import { getDefaultRoute } from "../../features/authentication/components/ProtectedRoute.jsx";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);

    try {
      const user = await login({
        email: email.trim(),
        password,
      });

      const requestedDestination = location.state?.from;

      {
        location.state?.registrationSuccess && (
          <div className="auth-notice" role="status">
            Your account has been created successfully. You can now sign in.
          </div>
        );
      }

      const destination =
        requestedDestination?.pathname &&
        requestedDestination.pathname.startsWith("/") &&
        !["/login", "/register"].includes(requestedDestination.pathname)
          ? requestedDestination
          : getDefaultRoute(user);

      navigate(destination, { replace: true });
    } catch (error) {
      setMessage(error.message || "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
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
          Please sign in to continue to your requested page.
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
          disabled={submitting}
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
            disabled={submitting}
          />

          <button
            className="auth-password-toggle"
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            disabled={submitting}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
          {!submitting && <span aria-hidden="true"> →</span>}
        </button>

        {message && (
          <div className="auth-notice" role="alert">
            {message}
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
