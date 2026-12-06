import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../app/providers/AuthProvider.jsx";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (password.length < 12 || password.length > 128) {
      setMessage("Your password must contain between 12 and 128 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    if (!accepted) {
      setMessage("Please agree to the account terms to continue.");
      return;
    }

    const nameParts = name.trim().split(/\s+/);

    if (nameParts.length < 2) {
      setMessage("Please enter both your first and last name.");
      return;
    }

    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ");

    setSubmitting(true);

    try {
      await register({
        firstName,
        lastName,
        email: email.trim(),
        phone: phone.trim() || null,
        password,
      });

      navigate("/login", {
        replace: true,
        state: {
          registrationSuccess: true,
          registeredEmail: email.trim(),
        },
      });
    } catch (error) {
      setMessage(error.message || "Unable to create your account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <div className="auth-card-heading">
        <span className="auth-eyebrow">GET STARTED</span>
        <h2>Create your account</h2>
        <p>Set up an account to keep your service information together.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-label" htmlFor="register-name">
          Full name
        </label>

        <input
          id="register-name"
          className="auth-input"
          autoComplete="name"
          placeholder="Your full name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          disabled={submitting}
        />

        <label className="auth-label" htmlFor="register-email">
          Email address
        </label>

        <input
          id="register-email"
          className="auth-input"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          disabled={submitting}
        />

        <label className="auth-label" htmlFor="register-phone">
          Phone number <span className="auth-optional">Optional</span>
        </label>

        <input
          id="register-phone"
          className="auth-input"
          type="tel"
          autoComplete="tel"
          placeholder="Your phone number"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          disabled={submitting}
        />

        <label className="auth-label" htmlFor="register-password">
          Password
        </label>

        <div className="auth-password-wrap">
          <input
            id="register-password"
            className="auth-input"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 12 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={12}
            maxLength={128}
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

        <label className="auth-label" htmlFor="register-confirm">
          Confirm password
        </label>

        <input
          id="register-confirm"
          className="auth-input"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Enter your password again"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          disabled={submitting}
        />

        <label className="auth-checkbox auth-terms">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
            disabled={submitting}
          />
          <span>I agree to the account terms and privacy policy.</span>
        </label>

        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
          {!submitting && <span aria-hidden="true"> →</span>}
        </button>

        {message && (
          <div className="auth-notice" role="alert">
            {message}
          </div>
        )}
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </section>
  );
}
