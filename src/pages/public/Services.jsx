import { Link } from 'react-router-dom'

const services = [
  {
    number: '01',
    name: 'House Washing',
    category: 'RESIDENTIAL',
    description: 'Refresh your home exterior by removing accumulated dirt, grime and environmental buildup.',
    image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1000&q=85',
    alt: 'Clean modern residential home exterior',
    features: ['Exterior siding', 'Exterior surfaces', 'General property refresh'],
  },
  {
    number: '02',
    name: 'Driveway Cleaning',
    category: 'RESIDENTIAL',
    description: 'Give your driveway a fresh appearance with professional cleaning for concrete and paved surfaces.',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&q=85',
    alt: 'Residential driveway and home exterior',
    features: ['Concrete driveways', 'Paved surfaces', 'Entrance areas'],
  },
  {
    number: '03',
    name: 'Roof Cleaning',
    category: 'RESIDENTIAL',
    description: 'Give your roof attention with an appropriate exterior cleaning approach for its surface.',
    image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1000&q=85',
    alt: 'Residential roof and exterior',
    features: ['Roof surface assessment', 'Exterior roof cleaning', 'Property-specific approach'],
  },
  {
    number: '04',
    name: 'Sidewalk Cleaning',
    category: 'RESIDENTIAL',
    description: 'Improve the appearance of walkways and surrounding paved areas around your property.',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000&q=85',
    alt: 'Clean paved walkway outside a home',
    features: ['Walkways', 'Pathways', 'Outdoor paved areas'],
  },
  {
    number: '05',
    name: 'Patio & Deck Cleaning',
    category: 'RESIDENTIAL',
    description: 'Refresh outdoor living spaces and give patios and decks the care their surfaces need.',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000&q=85',
    alt: 'Outdoor patio living space',
    features: ['Patios', 'Deck surfaces', 'Outdoor entertainment areas'],
  },
  {
    number: '06',
    name: 'Commercial Washing',
    category: 'COMMERCIAL',
    description: 'Exterior cleaning solutions for commercial properties and business premises.',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000&q=85',
    alt: 'Modern commercial building exterior',
    features: ['Commercial exteriors', 'Business premises', 'Property-specific requests'],
  },
]

const process = [
  {
    number: '01',
    title: 'Tell us what you need',
    description: 'Share your property details and the surfaces you would like cleaned.',
  },
  {
    number: '02',
    title: 'Discuss your project',
    description: 'We can review your requirements and discuss an appropriate service and quote.',
  },
  {
    number: '03',
    title: 'Plan your service',
    description: 'Once the details are agreed, arrange the next steps for your cleaning project.',
  },
]

export default function Services() {
  return (
    <div className="services-page">
      <section className="services-hero">
        <div className="services-hero__inner">
          <div className="services-hero__content">
            <span className="services-eyebrow">
              <span />
              WHAT WE DO
            </span>
            <h1>
              A cleaner exterior.
              <br />
              <span>A better first impression.</span>
            </h1>
            <p>
              From driveways to rooftops, explore exterior cleaning services
              designed around your property's needs.
            </p>
            <div className="services-hero__actions">
              <Link to="/request-quote" className="services-button services-button--primary">
                Request a free quote <span>↗</span>
              </Link>
              <Link to="/contact" className="services-button services-button--secondary">
                Talk to our team
              </Link>
            </div>
            <div className="services-hero__trust">
              <span className="services-trust-icon">✦</span>
              Residential and commercial exterior cleaning
            </div>
          </div>

          <div className="services-hero__visual">
            <img
              src="https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1200&q=90"
              alt="Beautifully maintained residential property"
            />
            <div className="services-hero__image-overlay" />
            <div className="services-hero__floating">
              <span className="services-hero__floating-icon">✳</span>
              <div>
                <strong>Fresh starts outside.</strong>
                <span>Professional exterior cleaning</span>
              </div>
            </div>
            <span className="services-hero__image-label">JB'S POWER WASHING · LLC</span>
          </div>
        </div>
        <div className="services-hero__bottom">
          <span>01 — OUR SERVICES</span>
          <span>BUILT AROUND QUALITY</span>
        </div>
      </section>

      <section className="services-catalog" id="all-services">
        <div className="services-section-heading">
          <div>
            <span className="services-eyebrow">EXPLORE WHAT WE OFFER</span>
            <h2>Find the right service<br />for your property.</h2>
          </div>
          <p>
            Every property is different. Explore our services and tell us
            what you would like to improve.
          </p>
        </div>

        <div className="services-grid">
          {services.map((service) => (
            <article className="services-card" key={service.number}>
              <div className="services-card__image">
                <img src={service.image} alt={service.alt} loading="lazy" />
                <span className="services-card__number">{service.number}</span>
                <span className="services-card__category">{service.category}</span>
              </div>
              <div className="services-card__content">
                <div className="services-card__title-row">
                  <h3>{service.name}</h3>
                  <span className="services-card__arrow">↗</span>
                </div>
                <p>{service.description}</p>
                <div className="services-card__features">
                  {service.features.map((feature) => (
                    <span key={feature}>
                      <span className="services-card__check">✓</span>
                      {feature}
                    </span>
                  ))}
                </div>
                <Link
                  to="/request-quote"
                  className="services-card__link"
                  aria-label={`Request a quote for ${service.name}`}
                >
                  Request this service <span>↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="services-process">
        <div className="services-process__intro">
          <span className="services-eyebrow">A SIMPLE EXPERIENCE</span>
          <h2>Getting started<br />should be easy.</h2>
          <p>
            We keep the process straightforward, from your first enquiry
            through to planning your cleaning service.
          </p>
          <Link to="/contact" className="services-process__link">
            Have a question? Contact us ↗
          </Link>
        </div>
        <div className="services-process__steps">
          {process.map((step) => (
            <article className="services-step" key={step.number}>
              <span className="services-step__number">{step.number}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
              <span className="services-step__arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="services-cta">
        <div className="services-cta__decoration">JB.</div>
        <div className="services-cta__content">
          <span className="services-eyebrow">LET'S GET STARTED</span>
          <h2>Ready to give your<br />property a refresh?</h2>
          <p>
            Tell us about your project. We'll help you explore the right
            exterior cleaning service for your needs.
          </p>
          <div className="services-hero__actions">
            <Link to="/request-quote" className="services-button services-button--light">
              Get a free quote <span>↗</span>
            </Link>
            <Link to="/contact" className="services-cta__contact">
              Contact us
            </Link>
          </div>
        </div>
        <div className="services-cta__side">
          <span>JB'S</span>
          <strong>POWER<br />WASHING</strong>
          <small>LLC · EXTERIOR CLEANING</small>
        </div>
      </section>
    </div>
  )
}
