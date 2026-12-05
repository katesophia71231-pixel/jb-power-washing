import { useState } from "react";

const services = [
  {
    number: "01",
    name: "House Washing",
    description:
      "Refresh your home’s exterior by removing built-up dirt, grime and environmental stains.",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=85",
  },
  {
    number: "02",
    name: "Driveway Cleaning",
    description:
      "Bring concrete and paved surfaces back to life with a thorough professional clean.",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&q=85",
  },
  {
    number: "03",
    name: "Roof Cleaning",
    description:
      "Give your roof the attention it deserves with careful exterior cleaning.",
    image:
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=900&q=85",
  },
];

const benefits = [
  [
    "01",
    "Professional results",
    "Careful workmanship and attention to detail on every project.",
  ],
  [
    "02",
    "Reliable service",
    "Clear communication and a straightforward service experience.",
  ],
  [
    "03",
    "Attention to detail",
    "We care about the little things that make a big difference.",
  ],
];

const gallery = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=85",
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&q=85",
  "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=85",
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handleQuote(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="site-header">
        <a href="#" className="brand" onClick={closeMenu}>
          <span className="brand-mark">JB</span>
          <span className="brand-name">
            JB'S POWER WASHING
            <small>LLC · PROFESSIONAL EXTERIOR CLEANING</small>
          </span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={menuOpen ? "nav-links nav-open" : "nav-links"}>
          <a href="#services" onClick={closeMenu}>
            Services
          </a>
          <a href="#about" onClick={closeMenu}>
            About
          </a>
          <a href="#gallery" onClick={closeMenu}>
            Our Work
          </a>
          <a href="#contact" onClick={closeMenu}>
            Contact
          </a>
          <a className="nav-cta" href="#quote" onClick={closeMenu}>
            Request a quote <span>↗</span>
          </a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-image" />
          <div className="hero-overlay" />

          <div className="hero-content">
            <div className="eyebrow hero-eyebrow">
              <span /> PROFESSIONAL POWER WASHING
            </div>

            <h1>
              A cleaner exterior.
              <br />
              <span>A better first impression.</span>
            </h1>

            <p>
              Give your property the care it deserves. Professional exterior
              cleaning with results you can see.
            </p>

            <div className="hero-actions">
              <a href="#quote" className="button button-primary">
                Get a free quote <span>↗</span>
              </a>
              <a href="#services" className="button button-outline">
                Explore services
              </a>
            </div>

            <div className="hero-note">
              <span className="hero-note-icon">✳</span>
              <span>Residential & commercial exterior cleaning</span>
            </div>
          </div>

          <div className="hero-bottom">
            <span>QUALITY WORK. CLEAN RESULTS.</span>
            <span>01 — 03</span>
          </div>
        </section>

        <section className="intro section">
          <div className="intro-label">
            <span className="eyebrow">THE JB DIFFERENCE</span>
            <span className="intro-line" />
          </div>

          <div className="intro-content">
            <h2>
              Your property deserves
              <br />
              <span>a fresh start.</span>
            </h2>
            <p>
              Dirt, grime and weather can take away from the appearance of even
              the best-maintained property. We're here to help bring that clean,
              refreshed look back.
            </p>
            <a href="#about" className="text-link">
              Get to know us <span>↗</span>
            </a>
          </div>
        </section>

        <section className="services-section section" id="services">
          <div className="section-heading">
            <div>
              <span className="eyebrow">WHAT WE DO</span>
              <h2>
                Cleaning that makes
                <br />a difference.
              </h2>
            </div>
            <p>
              From the driveway to the rooftop, explore our exterior cleaning
              services.
            </p>
          </div>

          <div className="service-grid">
            {services.map((service) => (
              <article className="service-card" key={service.number}>
                <div className="service-image">
                  <img src={service.image} alt={service.name} loading="lazy" />
                  <span className="service-number">{service.number}</span>
                </div>
                <div className="service-info">
                  <div>
                    <h3>{service.name}</h3>
                    <p>{service.description}</p>
                  </div>
                  <a
                    href="#quote"
                    aria-label={`Request a quote for ${service.name}`}
                  >
                    ↗
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="services-footer">
            <span>Looking for something else?</span>
            <a href="#contact" className="text-link">
              Talk to our team ↗
            </a>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85"
              alt="Beautifully maintained residential property"
              loading="lazy"
            />
            <div className="image-caption">A CLEANER PROPERTY STARTS HERE.</div>
          </div>

          <div className="about-content">
            <span className="eyebrow">WHY JB'S POWER WASHING</span>
            <h2>More than just a wash.</h2>
            <p>
              We believe exterior cleaning should be simple: quality work,
              dependable service and a property you're proud to show off.
            </p>

            <div className="benefit-list">
              {benefits.map(([number, title, description]) => (
                <div className="benefit" key={number}>
                  <span>{number}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </div>
              ))}
            </div>

            <a href="#quote" className="button button-dark">
              Let's get started <span>↗</span>
            </a>
          </div>
        </section>

        <section className="gallery-section section" id="gallery">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A CLOSER LOOK</span>
              <h2>
                Our work speaks
                <br />
                for itself.
              </h2>
            </div>
            <p>
              A glimpse of the properties and surfaces we're passionate about
              keeping clean.
            </p>
          </div>

          <div className="gallery-grid">
            {gallery.map((image, index) => (
              <div
                className={`gallery-image gallery-image-${index + 1}`}
                key={image}
              >
                <img
                  src={image}
                  alt={`Exterior cleaning inspiration ${index + 1}`}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
          <p className="gallery-disclaimer">
            Illustrative property photography. Actual project photos can be
            added here.
          </p>
        </section>

        <section className="quote-section" id="quote">
          <div className="quote-copy">
            <span className="eyebrow">LET'S GET STARTED</span>
            <h2>
              Ready for a<br />
              fresh perspective?
            </h2>
            <p>
              Tell us a little about your project. We'll have a starting point
              for discussing your cleaning needs.
            </p>
            <div className="quote-decoration">
              JB<span>.</span>
            </div>
          </div>

          <form className="quote-form" onSubmit={handleQuote}>
            {submitted ? (
              <div className="success-message">
                <span>✓</span>
                <h3>Thanks for reaching out!</h3>
                <p>
                  This is currently a frontend demonstration. Quote submission
                  will be connected to the business backend during the
                  integration phase.
                </p>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => setSubmitted(false)}
                >
                  Submit another request ↗
                </button>
              </div>
            ) : (
              <>
                <span className="eyebrow">REQUEST A QUOTE</span>
                <h3>Tell us about your project.</h3>

                <label>
                  Your name
                  <input name="name" placeholder="Full name" required />
                </label>

                <div className="form-row">
                  <label>
                    Email address
                    <input
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      required
                    />
                  </label>
                  <label>
                    Phone number
                    <input name="phone" type="tel" placeholder="Your number" />
                  </label>
                </div>

                <label>
                  Service you're interested in
                  <select name="service" required defaultValue="">
                    <option value="" disabled>
                      Select a service
                    </option>
                    <option>House Washing</option>
                    <option>Driveway Cleaning</option>
                    <option>Roof Cleaning</option>
                    <option>Other / Not sure</option>
                  </select>
                </label>

                <label>
                  Tell us about the job
                  <textarea
                    name="details"
                    rows="3"
                    placeholder="Describe the property and what you'd like cleaned..."
                  />
                </label>

                <button
                  className="button button-primary submit-button"
                  type="submit"
                >
                  Send quote request <span>↗</span>
                </button>
                <p className="form-note">
                  No commitment. Just a starting point for your project.
                </p>
              </>
            )}
          </form>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="#" className="brand">
              <span className="brand-mark">JB</span>
              <span className="brand-name">
                JB'S POWER WASHING
                <small>LLC · PROFESSIONAL EXTERIOR CLEANING</small>
              </span>
            </a>
            <p>Bringing a fresh perspective to exterior cleaning.</p>
          </div>

          <div className="footer-column">
            <h4>Explore</h4>
            <a href="#services">Our services</a>
            <a href="#about">About us</a>
            <a href="#gallery">Our work</a>
          </div>

          <div className="footer-column">
            <h4>Get started</h4>
            <a href="#quote">Request a quote</a>
            <a href="#contact">Contact us</a>
          </div>

          <div className="footer-column">
            <h4>Business</h4>
            <span>JB's Power Washing, LLC</span>
            <span>Professional exterior cleaning</span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} JB's Power Washing, LLC.</span>
          <span>BUILT AROUND QUALITY.</span>
        </div>
      </footer>
    </>
  );
}
