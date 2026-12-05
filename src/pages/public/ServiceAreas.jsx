import { Link } from "react-router-dom";

const services = [
  {
    number: "01",
    title: "House Washing",
    description:
      "Refresh your home's exterior by removing built-up dirt, grime and organic growth with an appropriate cleaning approach.",
    detail: "Exterior surfaces",
  },
  {
    number: "02",
    title: "Driveway Cleaning",
    description:
      "Bring concrete and other hard surfaces back to a cleaner appearance by tackling accumulated grime and surface buildup.",
    detail: "Concrete and hard surfaces",
  },
  {
    number: "03",
    title: "Roof Cleaning",
    description:
      "Give your roof the attention it needs with a cleaning approach suited to its surface and condition.",
    detail: "Roof surfaces",
  },
];

export default function ServiceAreas() {
  return (
    <div className="service-area-page">
      <section className="service-area-hero">
        <div className="service-area-hero__content">
          <span className="service-area-eyebrow">
            <span className="service-area-eyebrow__dot" />
            PROUDLY SERVING PITTSBURGH
          </span>

          <h1>
            A cleaner property.
            <span>Right here in Pittsburgh.</span>
          </h1>

          <p>
            From exterior house washing to driveway and roof cleaning, JB's
            Power Washing helps Pittsburgh property owners give their exteriors
            a fresh start.
          </p>

          <div className="service-area-hero__actions">
            <Link to="/request-quote" className="service-area-button">
              Request a free quote
              <span aria-hidden="true">↗</span>
            </Link>

            <a href="tel:+14129735920" className="service-area-phone">
              Call (412) 973-5920
            </a>
          </div>
        </div>

        <div className="service-area-hero__visual">
          <div className="service-area-visual-card">
            <div className="service-area-visual-card__top">
              <span className="service-area-visual-card__icon">⌖</span>
              <span>OUR SERVICE LOCATION</span>
            </div>

            <div className="service-area-visual-card__city">
              Pittsburgh
              <span>Pennsylvania, USA</span>
            </div>

            <div className="service-area-visual-card__line" />

            <div className="service-area-visual-card__bottom">
              <span>BASED IN PITTSBURGH</span>
              <span className="service-area-visual-card__status">
                <span />
                Local service
              </span>
            </div>
          </div>

          <div className="service-area-hero__decoration service-area-hero__decoration--one" />
          <div className="service-area-hero__decoration service-area-hero__decoration--two" />
        </div>
      </section>

      <section className="service-area-location">
        <div className="service-area-location__intro">
          <span className="service-area-kicker">WHERE WE WORK</span>
          <h2>Serving Pittsburgh, Pennsylvania.</h2>
          <p>
            JB's Power Washing is based in Pittsburgh. If your property is in
            the city, get in touch and tell us what needs cleaning. For
            locations outside Pittsburgh, contact us to confirm whether your
            property is within our service range.
          </p>
        </div>

        <div className="service-area-location-card">
          <div className="service-area-location-card__header">
            <span className="service-area-location-card__pin">⌖</span>
            <span>BUSINESS LOCATION</span>
          </div>

          <h3>JB's Power Washing, LLC</h3>
          <p>5831 Forward Ave</p>
          <p>Pittsburgh, PA 15217</p>

          <a href="tel:+14129735920">
            <span>412-973-5920</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <section className="service-area-services">
        <div className="service-area-section-heading">
          <div>
            <span className="service-area-kicker">WHAT WE CLEAN</span>
            <h2>Exterior cleaning for your property.</h2>
          </div>

          <Link to="/services" className="service-area-text-link">
            Explore all services <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="service-area-service-grid">
          {services.map((service) => (
            <article className="service-area-service-card" key={service.number}>
              <span className="service-area-service-card__number">
                {service.number}
              </span>

              <div className="service-area-service-card__symbol">
                {service.number === "01"
                  ? "⌂"
                  : service.number === "02"
                    ? "▦"
                    : "⌃"}
              </div>

              <span className="service-area-service-card__detail">
                {service.detail}
              </span>

              <h3>{service.title}</h3>
              <p>{service.description}</p>

              <Link to="/request-quote">
                Get a quote <span aria-hidden="true">↗</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="service-area-enquiry">
        <div>
          <span className="service-area-kicker">
            NOT SURE IF WE COVER YOUR AREA?
          </span>
          <h2>Your property might be closer than you think.</h2>
          <p>
            Tell us where your property is located and what kind of cleaning you
            need. We'll help you find out whether we can take on your project.
          </p>
        </div>

        <div className="service-area-enquiry__actions">
          <Link to="/contact" className="service-area-button">
            Contact our team <span aria-hidden="true">↗</span>
          </Link>
          <a href="tel:+14129735920">Or call (412) 973-5920</a>
        </div>
      </section>
    </div>
  );
}
