import { useState } from "react";
import { Link } from "react-router-dom";

const services = [
  "House washing",
  "Driveway cleaning",
  "Sidewalk cleaning",
  "Patio and deck cleaning",
  "Roof cleaning",
  "Commercial pressure washing",
  "Other",
];

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <div className="contact-hero__content">
          <span className="contact-eyebrow">
            <span className="contact-eyebrow__dot" />
            LET'S GET STARTED
          </span>
          <h1>
            Let's make your
            <span> property shine.</span>
          </h1>
          <p>
            Have a cleaning project in mind? Tell us a little about it.
            We'll help you take the next step toward a cleaner exterior.
          </p>
          <div className="contact-hero__actions">
            <a href="#contact-form" className="contact-primary-button">
              Send an enquiry <span aria-hidden="true">↗</span>
            </a>
            <Link to="/services" className="contact-secondary-link">
              Explore our services
            </Link>
          </div>
          <div className="contact-hero__trust">
            <span className="contact-trust-mark">JB</span>
            <span>
              <strong>JB's Power Washing</strong>
              <small>Exterior cleaning made simple</small>
            </span>
          </div>
        </div>

        <div className="contact-hero__visual" aria-hidden="true">
          <div className="contact-visual-glow" />
          <div className="contact-visual-card">
            <div className="contact-visual-card__top">
              <span className="contact-visual-label">A FRESH START</span>
              <span className="contact-visual-spark">✳</span>
            </div>
            <div className="contact-visual-art">
              <div className="contact-art-sun" />
              <div className="contact-art-house">
                <div className="contact-art-roof" />
                <div className="contact-art-wall">
                  <span className="contact-art-window" />
                  <span className="contact-art-door" />
                  <span className="contact-art-window" />
                </div>
              </div>
              <div className="contact-art-ground" />
              <div className="contact-art-water water-one" />
              <div className="contact-art-water water-two" />
            </div>
            <div className="contact-visual-card__bottom">
              <span>YOUR PROPERTY</span>
              <strong>Ready for a refresh?</strong>
            </div>
          </div>
          <div className="contact-floating-note">
            <span className="contact-floating-note__icon">✦</span>
            <span>
              <strong>Every project starts</strong>
              <small>with a conversation.</small>
            </span>
          </div>
        </div>
      </section>

      <section className="contact-content" id="contact-form">
        <div className="contact-intro">
          <span className="contact-section-eyebrow">GET IN TOUCH</span>
          <h2>Tell us what you need.</h2>
          <p>
            Share a few details about your property and the service you're
            interested in. We'll use this information to understand your
            project.
          </p>

          <div className="contact-help-card">
            <div className="contact-help-icon">?</div>
            <div>
              <strong>Not sure which service you need?</strong>
              <p>
                That's completely fine. Describe the area you'd like cleaned
                and we can help you identify the right service.
              </p>
              <Link to="/services">Browse available services ↗</Link>
            </div>
          </div>

          <div className="contact-quote-card">
            <span className="contact-quote-card__symbol">JB</span>
            <div>
              <strong>Looking for a price estimate?</strong>
              <p>Use the dedicated quote request page to get started.</p>
              <Link to="/request-quote">Request a quote ↗</Link>
            </div>
          </div>
        </div>

        <div className="contact-form-card">
          {submitted ? (
            <div className="contact-success" role="status">
              <div className="contact-success__icon">✓</div>
              <span className="contact-section-eyebrow">FORM PREVIEW</span>
              <h2>Your enquiry is ready.</h2>
              <p>
                This form is currently a frontend preview. Your details have
                not been sent or stored. Enquiry delivery will be enabled
                when the backend is connected.
              </p>
              <button
                type="button"
                className="contact-primary-button"
                onClick={() => setSubmitted(false)}
              >
                Submit another enquiry
              </button>
            </div>
          ) : (
            <>
              <div className="contact-form-heading">
                <div>
                  <span className="contact-section-eyebrow">ENQUIRY FORM</span>
                  <h2>Start a conversation</h2>
                </div>
                <span className="contact-form-step">01 / 01</span>
              </div>
              <p className="contact-form-description">
                Fields marked with an asterisk are required.
              </p>

              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-field-row">
                  <label className="contact-field">
                    <span>Full name <b>*</b></span>
                    <input
                      type="text"
                      name="name"
                      placeholder="Your name"
                      autoComplete="name"
                      required
                    />
                  </label>
                  <label className="contact-field">
                    <span>Email address <b>*</b></span>
                    <input
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />
                  </label>
                </div>

                <div className="contact-field-row">
                  <label className="contact-field">
                    <span>Phone number</span>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Your phone number"
                      autoComplete="tel"
                    />
                  </label>
                  <label className="contact-field">
                    <span>Service you're interested in <b>*</b></span>
                    <select name="service" defaultValue="" required>
                      <option value="" disabled>Select a service</option>
                      {services.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="contact-field">
                  <span>Property address or area</span>
                  <input
                    type="text"
                    name="address"
                    placeholder="Where is the property located?"
                    autoComplete="street-address"
                  />
                </label>

                <label className="contact-field">
                  <span>Tell us about your project <b>*</b></span>
                  <textarea
                    name="message"
                    rows="5"
                    placeholder="What would you like cleaned? Include any useful details..."
                    required
                  />
                </label>

                <button type="submit" className="contact-submit-button">
                  Submit enquiry <span aria-hidden="true">↗</span>
                </button>
                <p className="contact-form-footnote">
                  Preview only. Submitting this form does not send your
                  information.
                </p>
              </form>
            </>
          )}
        </div>
      </section>

      <section className="contact-bottom">
        <div>
          <span className="contact-section-eyebrow">THE NEXT STEP</span>
          <h2>A cleaner property is closer than you think.</h2>
          <p>Explore what we can do for your home's exterior.</p>
        </div>
        <Link to="/services" className="contact-bottom-button">
          Explore our services <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </main>
  );
}
