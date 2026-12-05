import { Link } from "react-router-dom";

const values = [
  {
    number: "01",
    title: "Quality comes first",
    description:
      "Every property deserves care and attention. We focus on delivering a thorough, considered cleaning experience.",
    icon: "✦",
  },
  {
    number: "02",
    title: "Dependable service",
    description:
      "Clear communication and a straightforward process help make your exterior cleaning experience easier.",
    icon: "◈",
  },
  {
    number: "03",
    title: "Pride in the details",
    description:
      "From the first conversation to the finished result, the details matter. We want you to feel good about your property.",
    icon: "⌂",
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us what you need",
    description:
      "Get in touch and tell us about your property and the areas you'd like cleaned.",
  },
  {
    number: "02",
    title: "Discuss your project",
    description:
      "We'll discuss the work you're looking for and the next steps for your cleaning project.",
  },
  {
    number: "03",
    title: "Enjoy a fresher exterior",
    description:
      "The goal is simple: a cleaner-looking property and a service experience you can feel good about.",
  },
];

export default function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-container about-hero__grid">
          <div className="about-hero__content">
            <span className="about-eyebrow">
              <span />
              GET TO KNOW US
            </span>
            <h1>
              More than just
              <span> a wash.</span>
            </h1>
            <p>
              We believe exterior cleaning should be simple: quality work,
              dependable service, and a property you're proud to show off.
            </p>
            <div className="about-hero__actions">
              <Link
                to="/contact"
                className="about-button about-button--primary"
              >
                Let's talk about your project <span>↗</span>
              </Link>
              <Link to="/services" className="about-text-link">
                Explore our services
              </Link>
            </div>
            <div className="about-hero__signature">
              <span className="about-hero__signature-mark">JB</span>
              <span>
                <strong>JB'S POWER WASHING</strong>
                <small>PROFESSIONAL EXTERIOR CLEANING</small>
              </span>
            </div>
          </div>

          <div className="about-hero__visual">
            <img
              src="https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1200&q=85"
              alt="Clean and well-maintained residential property"
            />
            <div className="about-hero__image-label">
              <span>01 / OUR APPROACH</span>
              <strong>A fresh perspective on exterior cleaning.</strong>
            </div>
            <div className="about-hero__floating">
              <span>✦</span>
              <div>
                <strong>Quality in every detail</strong>
                <small>Built around doing the job with care</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-intro">
        <div className="about-container about-intro__grid">
          <div>
            <span className="about-eyebrow">WHO WE ARE</span>
            <h2>
              Your property deserves
              <span> a little more care.</span>
            </h2>
          </div>
          <div className="about-intro__copy">
            <p>
              The outside of your property makes an impression. Dirt, grime, and
              everyday outdoor buildup can take away from the appearance of a
              space you work hard to maintain.
            </p>
            <p>
              JB's Power Washing is focused on making exterior cleaning
              straightforward. Whether you're looking to refresh your home or
              maintain a commercial property, we're here to help you explore the
              right cleaning service for your needs.
            </p>
          </div>
        </div>
      </section>

      <section className="about-values">
        <div className="about-container">
          <div className="about-section-heading">
            <div>
              <span className="about-eyebrow">WHAT MATTERS TO US</span>
              <h2>The difference is in the details.</h2>
            </div>
            <p>
              A good service experience is about more than the finished surface.
              It's also about how the work is approached.
            </p>
          </div>

          <div className="about-values__grid">
            {values.map((value) => (
              <article className="about-value-card" key={value.number}>
                <div className="about-value-card__top">
                  <span>{value.number}</span>
                  <span className="about-value-card__icon">{value.icon}</span>
                </div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
                <div className="about-value-card__line" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-process">
        <div className="about-container about-process__grid">
          <div className="about-process__visual">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1100&q=85"
              alt="Beautiful residential exterior"
              loading="lazy"
            />
            <span>CARE FOR YOUR PROPERTY. CONFIDENCE IN THE PROCESS.</span>
          </div>

          <div className="about-process__content">
            <span className="about-eyebrow">A STRAIGHTFORWARD APPROACH</span>
            <h2>
              Simple from
              <span> start to finish.</span>
            </h2>
            <p className="about-process__lead">
              Getting your exterior cleaning project started shouldn't be
              complicated.
            </p>

            <div className="about-steps">
              {steps.map((step) => (
                <div className="about-step" key={step.number}>
                  <span className="about-step__number">{step.number}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="about-cta">
        <div className="about-container">
          <div className="about-cta__inner">
            <div>
              <span className="about-eyebrow">READY TO GET STARTED?</span>
              <h2>
                Let's give your property
                <span> a fresh start.</span>
              </h2>
              <p>
                Tell us what you have in mind. We'd be glad to discuss your
                exterior cleaning needs.
              </p>
            </div>
            <div className="about-cta__actions">
              <Link to="/contact" className="about-button about-button--light">
                Contact us <span>↗</span>
              </Link>
              <Link to="/services" className="about-cta__secondary">
                View our services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
