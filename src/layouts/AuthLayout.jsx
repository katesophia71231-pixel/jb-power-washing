import { Link, Outlet } from "react-router-dom";
import PageTransition from "../components/common/PageTransition.jsx";

export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <aside className="auth-showcase">
        <Link to="/" className="auth-showcase-brand">
          <span className="auth-brand-mark">JB</span>
          <span>
            JB's <strong>Power Washing</strong>
          </span>
        </Link>

        <div className="auth-showcase-content">
          <span className="auth-eyebrow">YOUR PROPERTY. OUR PRIORITY.</span>
          <h1>A cleaner property starts with a better experience.</h1>
          <p>
            Manage your quotes, appointments and service history in one
            convenient place.
          </p>

          <div className="auth-showcase-points">
            <div>
              <span>01</span>
              <p>Keep track of your service requests</p>
            </div>
            <div>
              <span>02</span>
              <p>Stay up to date with appointments</p>
            </div>
            <div>
              <span>03</span>
              <p>Access your account information</p>
            </div>
          </div>
        </div>

        <div className="auth-showcase-footer">
          <span>JB's Power Washing, LLC</span>
          <span>Pittsburgh, Pennsylvania</span>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-mobile-brand">
          <Link to="/" className="auth-showcase-brand">
            <span className="auth-brand-mark">JB</span>
            <span>
              JB's <strong>Power Washing</strong>
            </span>
          </Link>
        </div>
        <div className="auth-content">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </div>
        <footer className="auth-main-footer">
          <span>© {new Date().getFullYear()} JB's Power Washing, LLC</span>
          <Link to="/">Back to website</Link>
        </footer>
      </main>
    </div>
  );
}
