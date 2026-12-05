import { useState } from "react";
import { Link } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Your password must contain at least 8 characters.");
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

    setMessage(
      "Your details passed the form checks. Account creation is not connected yet, so no account has been created.",
    );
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
            placeholder="At least 8 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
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
        />

        <label className="auth-checkbox auth-terms">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
          />
          <span>I agree to the account terms and privacy policy.</span>
        </label>

        <button className="auth-submit" type="submit">
          Create account <span aria-hidden="true">→</span>
        </button>

        {message && (
          <div className="auth-notice" role="status">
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
