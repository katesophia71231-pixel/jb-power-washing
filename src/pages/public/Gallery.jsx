import { useState } from "react";
import { Link } from "react-router-dom";

const projects = [
  {
    id: 1,
    title: "Exterior House Refresh",
    category: "House Washing",
    location: "Residential property",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85",
    description:
      "A fresh-looking exterior with attention to the surfaces that make a property stand out.",
  },
  {
    id: 2,
    title: "Driveway Transformation",
    category: "Driveway Cleaning",
    location: "Residential driveway",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85",
    description:
      "A closer look at the kind of clean, welcoming outdoor spaces homeowners love.",
  },
  {
    id: 3,
    title: "Modern Property Exterior",
    category: "House Washing",
    location: "Residential property",
    image:
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=85",
    description:
      "Exterior care that helps maintain a property's overall appearance.",
  },
  {
    id: 4,
    title: "Outdoor Living Space",
    category: "Driveway Cleaning",
    location: "Outdoor area",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85",
    description: "A clean and inviting outdoor space ready to be enjoyed.",
  },
  {
    id: 5,
    title: "Roofline and Exterior",
    category: "Roof Cleaning",
    location: "Residential property",
    image:
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=85",
    description:
      "A showcase of the exterior details that contribute to a well-maintained home.",
  },
  {
    id: 6,
    title: "Property Detail",
    category: "House Washing",
    location: "Residential property",
    image:
      "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=1400&q=85",
    description:
      "Thoughtful exterior maintenance makes a difference to the overall look of a home.",
  },
];

const categories = [
  "All Projects",
  "House Washing",
  "Driveway Cleaning",
  "Roof Cleaning",
];

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState("All Projects");
  const [selectedProject, setSelectedProject] = useState(null);

  const filteredProjects =
    activeCategory === "All Projects"
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  return (
    <div className="gallery-page">
      <section className="gallery-hero">
        <div className="gallery-hero__background" />
        <div className="gallery-container gallery-hero__content">
          <span className="gallery-eyebrow">
            <span />
            THE JB DIFFERENCE
          </span>
          <h1>
            A closer look at
            <br />
            <span>the possibilities.</span>
          </h1>
          <p>
            Explore our visual showcase of residential exteriors and outdoor
            spaces. See the difference professional property care can make.
          </p>
          <div className="gallery-hero__actions">
            <Link
              to="/request-quote"
              className="gallery-button gallery-button--primary"
            >
              Request a free quote <span>↗</span>
            </Link>
            <a href="#gallery-projects" className="gallery-text-link">
              Explore the gallery <span>↓</span>
            </a>
          </div>
          <div className="gallery-hero__note">
            <span className="gallery-hero__note-icon">✦</span>
            <span>Quality care. A cleaner-looking property.</span>
          </div>
        </div>
      </section>

      <section className="gallery-intro">
        <div className="gallery-container gallery-intro__inner">
          <div>
            <span className="gallery-section-label">OUR VISUAL SHOWCASE</span>
            <h2>
              Every property has
              <br />
              <span>potential.</span>
            </h2>
          </div>
          <p>
            From exterior surfaces to outdoor spaces, discover the types of
            properties and areas that can benefit from professional cleaning.
          </p>
        </div>
      </section>

      <section className="gallery-projects" id="gallery-projects">
        <div className="gallery-container">
          <div className="gallery-projects__top">
            <div>
              <span className="gallery-section-label">
                EXPLORE THE COLLECTION
              </span>
              <h2>Browse by service</h2>
            </div>
            <span className="gallery-project-count">
              {filteredProjects.length.toString().padStart(2, "0")} VISUALS
            </span>
          </div>

          <div
            className="gallery-filters"
            aria-label="Filter gallery by service"
          >
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`gallery-filter ${
                  activeCategory === category ? "is-active" : ""
                }`}
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="gallery-grid">
            {filteredProjects.map((project, index) => (
              <button
                type="button"
                className={`gallery-card ${
                  index === 0 ? "gallery-card--featured" : ""
                }`}
                key={project.id}
                onClick={() => setSelectedProject(project)}
                aria-label={`View ${project.title}`}
              >
                <div className="gallery-card__image-wrap">
                  <img src={project.image} alt={project.title} loading="lazy" />
                  <span className="gallery-card__number">
                    {String(project.id).padStart(2, "0")}
                  </span>
                  <span className="gallery-card__open">↗</span>
                </div>
                <div className="gallery-card__content">
                  <div>
                    <span className="gallery-card__category">
                      {project.category}
                    </span>
                    <h3>{project.title}</h3>
                    <p>{project.location}</p>
                  </div>
                  <span className="gallery-card__arrow">↗</span>
                </div>
              </button>
            ))}
          </div>

          <p className="gallery-disclaimer">
            Image showcase: these are illustrative property images, not
            representations of confirmed JB's completed projects.
          </p>
        </div>
      </section>

      <section className="gallery-cta">
        <div className="gallery-container gallery-cta__inner">
          <div>
            <span className="gallery-eyebrow">
              <span />
              YOUR PROPERTY, YOUR NEXT PROJECT
            </span>
            <h2>
              Ready for a
              <br />
              <span>fresh start?</span>
            </h2>
            <p>
              Tell us what your property needs. Let's discuss the right cleaning
              service for your space.
            </p>
          </div>
          <Link
            to="/request-quote"
            className="gallery-button gallery-button--light"
          >
            Get your free quote <span>↗</span>
          </Link>
        </div>
      </section>

      {selectedProject && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          onClick={() => setSelectedProject(null)}
        >
          <button
            className="gallery-lightbox__close"
            type="button"
            onClick={() => setSelectedProject(null)}
            aria-label="Close image"
          >
            ×
          </button>
          <div
            className="gallery-lightbox__content"
            onClick={(event) => event.stopPropagation()}
          >
            <img src={selectedProject.image} alt={selectedProject.title} />
            <div className="gallery-lightbox__caption">
              <span>{selectedProject.category}</span>
              <h3>{selectedProject.title}</h3>
              <p>{selectedProject.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
