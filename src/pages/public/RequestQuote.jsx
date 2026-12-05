import { useState } from "react";
import { Link } from "react-router-dom";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  service: "",
  address: "",
  timing: "",
  details: "",
  contactMethod: "Email",
};

export default function RequestQuote() {
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(initialForm);
    setSubmitted(false);
  }

  return (
    <div className="public-quote">
      <section className="quote-hero">
        <div className="quote-hero__decoration quote-hero__decoration--one" />
        <div className="quote-hero__decoration quote-hero__decoration--two" />

        <div className="quote-container quote-hero__inner">
          <div className="quote-hero__copy">
            <span className="quote-eyebrow">
              <span /> START YOUR PROJECT
            </span>

            <h1>
              A cleaner property
              <br />
              starts <span>right here.</span>
            </h1>

            <p>
              Tell us a little about your property and the exterior cleaning
              service you're looking for.
            </p>

            <div className="quote-hero__trust">
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m5 12 4 4L19 6" />
                </svg>
                Straightforward enquiry
              </span>
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m5 12 4 4L19 6" />
                </svg>
                Property-specific details
              </span>
            </div>
          </div>

          <div className="quote-hero__visual" aria-hidden="true">
            <div className="quote-visual-card">
              <div className="quote-visual-card__top">
                <span>YOUR NEXT PROJECT</span>
                <span className="quote-visual-card__spark">✦</span>
              </div>

              <div className="quote-visual-card__illustration">
                <svg viewBox="0 0 420 280">
                  <path className="quote-house__shadow" d="M36 235h348" />
                  <path
                    className="quote-house__roof"
                    d="m72 133 138-99 138 99"
                  />
                  <path
                    className="quote-house__body"
                    d="M100 124h220v112H100z"
                  />
                  <path className="quote-house__door" d="M185 165h50v71h-50z" />
                  <path
                    className="quote-house__window"
                    d="M124 151h40v37h-40zM256 151h40v37h-40z"
                  />
                  <path
                    className="quote-house__detail"
                    d="M144 151v37m-20-18h40m112-19v37m-20-18h40"
                  />
                  <path
                    className="quote-house__detail"
                    d="M210 165v71m-16-34h3"
                  />
                  <path className="quote-house__ground" d="M65 236h290" />
                  <path
                    className="quote-house__water"
                    d="M47 259h326M77 270h266"
                  />
                  <path
                    className="quote-house__spark"
                    d="m347 56 5-13 5 13 13 5-13 5-5 13-5-13-13-5zM63 82l4-10 4 10 10 4-10 4-4 10-4-10-10-4z"
                  />
                </svg>
              </div>

              <div className="quote-visual-card__bottom">
                <span>PROPERTY CARE</span>
                <span>JB'S POWER WASHING</span>
              </div>
            </div>

            <div className="quote-floating-note">
              <span>✦</span>
              Your project begins here
            </div>
          </div>
        </div>
      </section>

      <section className="quote-form-section">
        <div className="quote-container">
          {submitted ? (
            <div className="quote-success">
              <div className="quote-success__icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m5 12 4 4L19 6" />
                </svg>
              </div>

              <span className="quote-eyebrow quote-eyebrow--light">
                ENQUIRY PREVIEW
              </span>

              <h2>Your quote request is ready.</h2>
              <p>
                Thanks, {form.fullName}. Your information has been captured in
                this page's preview state.
              </p>

              <div className="quote-success__notice">
                <strong>This is not a live submission.</strong>
                <span>
                  The website is not yet connected to an enquiry service, so
                  your information has not been sent to JB's Power Washing.
                  Please contact the business directly to submit a real enquiry.
                </span>
              </div>

              <div className="quote-success__summary">
                <h3>Your enquiry details</h3>
                <div>
                  <span>Name</span>
                  <strong>{form.fullName}</strong>
                </div>
                <div>
                  <span>Service</span>
                  <strong>{form.service}</strong>
                </div>
                <div>
                  <span>Property</span>
                  <strong>{form.address}</strong>
                </div>
                <div>
                  <span>Contact</span>
                  <strong>{form.contactMethod}</strong>
                </div>
              </div>

              <div className="quote-success__actions">
                <button
                  type="button"
                  className="quote-button quote-button--primary"
                  onClick={resetForm}
                >
                  Create another request
                </button>
                <Link
                  to="/contact"
                  className="quote-button quote-button--secondary"
                >
                  Contact the business
                </Link>
              </div>
            </div>
          ) : (
            <div className="quote-layout">
              <div className="quote-form-intro">
                <span className="quote-eyebrow quote-eyebrow--light">
                  REQUEST DETAILS
                </span>

                <h2>Tell us about your project.</h2>

                <p>
                  Complete the form with as much useful information as possible.
                  This helps describe the work you're interested in.
                </p>

                <div className="quote-form-intro__steps">
                  <div>
                    <span>01</span>
                    <div>
                      <strong>Your information</strong>
                      <p>Let us know how to identify and contact you.</p>
                    </div>
                  </div>

                  <div>
                    <span>02</span>
                    <div>
                      <strong>Property details</strong>
                      <p>Tell us where the work is and what you need.</p>
                    </div>
                  </div>

                  <div>
                    <span>03</span>
                    <div>
                      <strong>Review your enquiry</strong>
                      <p>Check your details before the preview confirmation.</p>
                    </div>
                  </div>
                </div>

                <div className="quote-form-intro__contact">
                  <span>Prefer to speak directly?</span>
                  <a href="tel:+14129735920">412-973-5920</a>
                </div>
              </div>

              <form className="quote-form" onSubmit={handleSubmit}>
                <div className="quote-form__heading">
                  <div>
                    <span>PROJECT ENQUIRY</span>
                    <h2>Request a quote</h2>
                  </div>
                  <span className="quote-form__step">FORM 01</span>
                </div>

                <p className="quote-form__required">
                  Fields marked with <span>*</span> are required.
                </p>

                <div className="quote-form__section-title">
                  <span>01</span>
                  <h3>Your contact information</h3>
                </div>

                <div className="quote-form__grid">
                  <label className="quote-field quote-field--full">
                    <span>
                      Full name <b>*</b>
                    </span>
                    <input
                      type="text"
                      name="fullName"
                      value={form.fullName}
                      onChange={updateField}
                      placeholder="Your full name"
                      autoComplete="name"
                      required
                    />
                  </label>

                  <label className="quote-field">
                    <span>
                      Email address <b>*</b>
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={updateField}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />
                  </label>

                  <label className="quote-field">
                    <span>Phone number</span>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={updateField}
                      placeholder="Your phone number"
                      autoComplete="tel"
                    />
                  </label>
                </div>

                <div className="quote-form__section-title">
                  <span>02</span>
                  <h3>Property and service details</h3>
                </div>

                <div className="quote-form__grid">
                  <label className="quote-field">
                    <span>
                      Service required <b>*</b>
                    </span>
                    <select
                      name="service"
                      value={form.service}
                      onChange={updateField}
                      required
                    >
                      <option value="">Choose a service</option>
                      <option value="House Washing">House Washing</option>
                      <option value="Driveway Cleaning">
                        Driveway Cleaning
                      </option>
                      <option value="Roof Cleaning">Roof Cleaning</option>
                      <option value="Multiple Services">
                        Multiple Services
                      </option>
                      <option value="Other">Other</option>
                    </select>
                  </label>

                  <label className="quote-field">
                    <span>Preferred timing</span>
                    <select
                      name="timing"
                      value={form.timing}
                      onChange={updateField}
                    >
                      <option value="">No preference</option>
                      <option value="As soon as possible">
                        As soon as possible
                      </option>
                      <option value="Within two weeks">Within two weeks</option>
                      <option value="Within a month">Within a month</option>
                      <option value="Flexible">I'm flexible</option>
                    </select>
                  </label>

                  <label className="quote-field quote-field--full">
                    <span>
                      Property address <b>*</b>
                    </span>
                    <input
                      type="text"
                      name="address"
                      value={form.address}
                      onChange={updateField}
                      placeholder="Street address, city, ZIP code"
                      autoComplete="street-address"
                      required
                    />
                  </label>

                  <label className="quote-field quote-field--full">
                    <span>Tell us more about the job</span>
                    <textarea
                      name="details"
                      value={form.details}
                      onChange={updateField}
                      placeholder="Describe the areas you want cleaned, property details or anything else that may help..."
                      rows={5}
                    />
                  </label>
                </div>

                <div className="quote-form__section-title">
                  <span>03</span>
                  <h3>Preferred contact method</h3>
                </div>

                <div className="quote-contact-options">
                  {["Email", "Phone"].map((method) => (
                    <label
                      key={method}
                      className={
                        form.contactMethod === method
                          ? "quote-contact-option is-selected"
                          : "quote-contact-option"
                      }
                    >
                      <input
                        type="radio"
                        name="contactMethod"
                        value={method}
                        checked={form.contactMethod === method}
                        onChange={updateField}
                      />
                      <span className="quote-contact-option__indicator" />
                      <span>{method}</span>
                    </label>
                  ))}
                </div>

                <div className="quote-form__footer">
                  <p>
                    By continuing, you are creating a local preview of your
                    enquiry. No information will be transmitted.
                  </p>

                  <button
                    type="submit"
                    className="quote-button quote-button--primary"
                  >
                    Review my request <span>→</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
