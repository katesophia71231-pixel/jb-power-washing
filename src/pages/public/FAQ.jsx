import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const categories = [
  "All questions",
  "Services",
  "Quotes",
  "Preparation",
  "Service area",
];

const questions = [
  {
    category: "Services",
    question: "What pressure washing services do you offer?",
    answer:
      "JB's Power Washing offers house washing, driveway cleaning and roof cleaning. If you have a different exterior cleaning requirement, contact us to discuss your property.",
  },
  {
    category: "Services",
    question: "Can I request more than one service?",
    answer:
      "Yes. You can include multiple cleaning requirements in your quote enquiry. Describe what you would like cleaned so the team can understand the full scope of your request.",
  },
  {
    category: "Services",
    question: "Do you clean residential properties?",
    answer:
      "The website is designed around residential exterior cleaning services. Contact the team with your property details to discuss your requirements.",
  },
  {
    category: "Quotes",
    question: "How do I request a quote?",
    answer:
      "Use the Request a Quote page to provide your contact information, property address, preferred service and any useful details. The team can then review your enquiry.",
  },
  {
    category: "Quotes",
    question: "Is requesting a quote free?",
    answer:
      "You can submit an enquiry to request pricing information. Any service pricing and arrangements should be confirmed directly with JB's Power Washing.",
  },
  {
    category: "Quotes",
    question: "What information should I include?",
    answer:
      "Include your property address, the service you are interested in, the areas you want cleaned and any details that could help explain the job.",
  },
  {
    category: "Preparation",
    question: "Do I need to prepare my property?",
    answer:
      "Preparation requirements can depend on the property and the service requested. Mention any access restrictions or special circumstances when requesting your quote.",
  },
  {
    category: "Preparation",
    question: "Should I be home during the service?",
    answer:
      "This depends on the agreed arrangements for your particular job. Confirm access and scheduling details with the team before your appointment.",
  },
  {
    category: "Service area",
    question: "Where does JB's Power Washing operate?",
    answer:
      "The business is based in Pittsburgh, Pennsylvania. Contact the team with your property address to confirm whether your location can be accommodated.",
  },
  {
    category: "Service area",
    question: "Can I enquire if I live outside Pittsburgh?",
    answer:
      "Yes. You can still submit an enquiry with your address. The team can review the location and let you know whether the requested service can be accommodated.",
  },
];

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState("All questions");
  const [search, setSearch] = useState("");
  const [openQuestion, setOpenQuestion] = useState(0);

  const filteredQuestions = useMemo(() => {
    const term = search.trim().toLowerCase();

    return questions.filter((item) => {
      const matchesCategory =
        activeCategory === "All questions" || item.category === activeCategory;

      const matchesSearch =
        !term ||
        item.question.toLowerCase().includes(term) ||
        item.answer.toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  function handleCategoryChange(category) {
    setActiveCategory(category);
    setOpenQuestion(0);
  }

  function handleSearch(value) {
    setSearch(value);
    setOpenQuestion(0);
  }

  return (
    <div className="public-faq">
      <section className="faq-hero">
        <div className="faq-hero__glow" />
        <div className="faq-container faq-hero__content">
          <span className="faq-eyebrow">
            <span /> HELP CENTRE
          </span>

          <h1>
            Questions?
            <br />
            <span>We've got answers.</span>
          </h1>

          <p>
            Find helpful information about our exterior cleaning services,
            requesting a quote and preparing for your service.
          </p>

          <div className="faq-search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>

            <input
              type="search"
              placeholder="Search your question..."
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              aria-label="Search frequently asked questions"
            />

            {search && (
              <button type="button" onClick={() => handleSearch("")}>
                Clear
              </button>
            )}
          </div>

          <div className="faq-hero__meta">
            <span>
              <span className="faq-status-dot" />
              Helpful information
            </span>
            <span>{questions.length} answers available</span>
          </div>
        </div>
      </section>

      <section className="faq-main">
        <div className="faq-container">
          <div className="faq-section-heading">
            <div>
              <span className="faq-eyebrow faq-eyebrow--light">
                KNOW BEFORE YOU BOOK
              </span>
              <h2>Frequently asked questions</h2>
              <p>Browse by topic or search for something specific.</p>
            </div>
          </div>

          <div className="faq-categories" aria-label="FAQ categories">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  activeCategory === category
                    ? "faq-category is-active"
                    : "faq-category"
                }
                onClick={() => handleCategoryChange(category)}
                aria-pressed={activeCategory === category}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="faq-content">
            <div className="faq-list">
              {filteredQuestions.length > 0 ? (
                filteredQuestions.map((item, index) => {
                  const isOpen = openQuestion === index;

                  return (
                    <article
                      className={`faq-item ${isOpen ? "is-open" : ""}`}
                      key={item.question}
                    >
                      <button
                        type="button"
                        className="faq-item__trigger"
                        onClick={() => setOpenQuestion(isOpen ? -1 : index)}
                        aria-expanded={isOpen}
                      >
                        <span className="faq-item__number">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <span className="faq-item__question">
                          <span className="faq-item__category">
                            {item.category}
                          </span>
                          {item.question}
                        </span>

                        <span className="faq-item__icon">
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                        </span>
                      </button>

                      {isOpen && (
                        <div className="faq-item__answer">
                          <p>{item.answer}</p>
                        </div>
                      )}
                    </article>
                  );
                })
              ) : (
                <div className="faq-empty">
                  <span className="faq-empty__icon">?</span>
                  <h3>No matching questions</h3>
                  <p>Try another search term or select a different category.</p>
                  <button
                    type="button"
                    onClick={() => {
                      handleSearch("");
                      handleCategoryChange("All questions");
                    }}
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>

            <aside className="faq-sidebar">
              <div className="faq-help-card">
                <span className="faq-help-card__icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 5h16v12H8l-4 3V5Z" />
                    <path d="M8 9h8M8 13h5" />
                  </svg>
                </span>

                <span className="faq-eyebrow faq-eyebrow--light">
                  STILL NEED HELP?
                </span>

                <h3>Let's talk about your property.</h3>
                <p>
                  Have a question that isn't covered here? Get in touch with the
                  team.
                </p>

                <Link to="/contact" className="faq-help-card__link">
                  Contact us <span>→</span>
                </Link>
              </div>

              <div className="faq-quote-card">
                <span className="faq-quote-card__icon">✦</span>
                <h3>Ready for a cleaner property?</h3>
                <p>Tell us what you need and request a quote.</p>
                <Link to="/request-quote">
                  Request a quote <span>→</span>
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="faq-bottom">
        <div className="faq-container faq-bottom__inner">
          <div>
            <span className="faq-eyebrow">YOUR PROPERTY, OUR PRIORITY</span>
            <h2>Let's get your project started.</h2>
            <p>
              Explore our services or send an enquiry to discuss your property.
            </p>
          </div>

          <div className="faq-bottom__actions">
            <Link to="/services" className="faq-button faq-button--outline">
              Explore services
            </Link>
            <Link
              to="/request-quote"
              className="faq-button faq-button--primary"
            >
              Get a quote <span>→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
