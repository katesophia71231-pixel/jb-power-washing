import { useState } from "react";
import { Link } from "react-router-dom";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Your new password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmation) {
      setMessage("The passwords do not match.");
      return;
    }

    setMessage(
      "Your password passed the form checks. Secure reset-token verification and password updates are not connected yet.",
    );
  }

  return (
    <section className="auth-card">
      <Link to="/login" className="auth-back-link">
        ← Back to sign in
      </Link>

      <div className="auth-icon">✦</div>

      <div className="auth-card-heading">
        <span className="auth-eyebrow">NEW PASSWORD</span>
        <h2>Choose a new password</h2>
        <p>Create a new password for your account.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-label" htmlFor="reset-password">
          New password
        </label>
        <div className="auth-password-wrap">
          <input
            id="reset-password"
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

        <label className="auth-label" htmlFor="reset-confirm">
          Confirm new password
        </label>
        <input
          id="reset-confirm"
          className="auth-input"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Enter your new password again"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          required
        />

        <button className="auth-submit" type="submit">
          Update password <span aria-hidden="true">→</span>
        </button>
      </form>

      {message && (
        <div className="auth-notice" role="status">
          {message}
        </div>
      )}

      <p className="auth-switch">
        Need a new recovery request?{" "}
        <Link to="/forgot-password">Start again</Link>
      </p>
    </section>
  );
}
