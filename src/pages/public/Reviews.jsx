import { Link } from "react-router-dom";

const expectations = [
  {
    number: "01",
    title: "Clear communication",
    description:
      "Know what to expect, discuss your requirements and get clear answers before work begins.",
    icon: "✉",
  },
  {
    number: "02",
    title: "Careful attention",
    description:
      "Every property deserves a thoughtful approach and attention to the areas being cleaned.",
    icon: "✦",
  },
  {
    number: "03",
    title: "Dependable service",
    description:
      "A straightforward service experience, from the first enquiry through to the finished job.",
    icon: "✓",
  },
];

export default function Reviews() {
  return (
    <main className="reviews-page">
      <section className="reviews-hero">
        <div className="reviews-hero__image" />
        <div className="reviews-container reviews-hero__content">
          <span className="reviews-eyebrow">
            <span />
            CUSTOMER EXPERIENCE
          </span>
          <h1>
            Good service.
            <br />
            <span>Worth talking about.</span>
          </h1>
          <p>
            Choosing someone to care for your property should feel simple.
            Discover what JB's Power Washing aims to deliver with every service.
          </p>
          <Link to="/contact" className="reviews-button">
            Get in touch <span>↗</span>
          </Link>
        </div>
      </section>

      <section className="reviews-intro">
        <div className="reviews-container reviews-intro__inner">
          <div>
            <span className="reviews-label">THE CUSTOMER EXPERIENCE</span>
            <h2>
              More than a clean.
              <br />
              <span>A better experience.</span>
            </h2>
          </div>
          <p>
            Great service is about more than the finished surface. It's also
            about communication, care and making the whole process
            straightforward.
          </p>
        </div>
      </section>

      <section className="reviews-values">
        <div className="reviews-container">
          <div className="reviews-values__heading">
            <span className="reviews-label">WHAT MATTERS TO US</span>
            <h2>What you can expect</h2>
            <p>
              The principles behind the experience we're working to provide.
            </p>
          </div>

          <div className="reviews-values__grid">
            {expectations.map((item) => (
              <article className="reviews-value-card" key={item.number}>
                <div className="reviews-value-card__top">
                  <span className="reviews-value-card__icon">{item.icon}</span>
                  <span className="reviews-value-card__number">
                    {item.number}
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="reviews-wall">
        <div className="reviews-container">
          <div className="reviews-wall__heading">
            <div>
              <span className="reviews-label">CUSTOMER FEEDBACK</span>
              <h2>Real experiences matter.</h2>
            </div>
            <span className="reviews-wall__mark">JB.</span>
          </div>

          <div className="reviews-empty">
            <div className="reviews-empty__icon">✦</div>
            <span className="reviews-empty__label">A SPACE FOR YOUR VOICE</span>
            <h3>Your experience belongs here.</h3>
            <p>
              Customer feedback will be featured here as genuine reviews are
              collected and approved for publication.
            </p>
            <Link to="/contact" className="reviews-empty__link">
              Share your feedback <span>↗</span>
            </Link>
          </div>

          <p className="reviews-note">
            No customer testimonials or ratings have been published in this
            preview.
          </p>
        </div>
      </section>

      <section className="reviews-cta">
        <div className="reviews-container reviews-cta__inner">
          <div>
            <span className="reviews-eyebrow">
              <span />
              LET'S GET STARTED
            </span>
            <h2>
              Experience the
              <br />
              <span>JB difference.</span>
            </h2>
            <p>
              Have a property that needs attention? Tell us what you're looking
              for and we'll help you take the next step.
            </p>
          </div>
          <div className="reviews-cta__actions">
            <Link
              to="/request-quote"
              className="reviews-button reviews-button--light"
            >
              Request a free quote <span>↗</span>
            </Link>
            <Link to="/services" className="reviews-cta__secondary">
              Explore our services
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
