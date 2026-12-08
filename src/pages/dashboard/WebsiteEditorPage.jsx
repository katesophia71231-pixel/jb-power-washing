import { useMemo, useState } from "react";
import DashboardModalOverlay from "../../components/common/DashboardModalOverlay.jsx";

const initialSections = [
  {
    id: "hero",
    name: "Hero section",
    type: "Main banner",
    visible: true,
    title: "A cleaner property starts here.",
    subtitle:
      "Professional pressure washing for homes and businesses across Pittsburgh.",
    button: "Request a free quote",
  },
  {
    id: "services",
    name: "Services",
    type: "Service showcase",
    visible: true,
    title: "Exterior cleaning, done right.",
    subtitle: "Explore our residential and commercial cleaning services.",
    button: "Explore services",
  },
  {
    id: "about",
    name: "About section",
    type: "Brand introduction",
    visible: true,
    title: "Your property deserves a fresh start.",
    subtitle: "Reliable exterior cleaning with attention to every detail.",
    button: "Meet the team",
  },
  {
    id: "cta",
    name: "Call to action",
    type: "Contact banner",
    visible: true,
    title: "Ready to refresh your property?",
    subtitle: "Tell us what you need cleaned and request a quote.",
    button: "Get in touch",
  },
];

const initialPages = [
  { id: "home", name: "Home", path: "/", visible: true },
  { id: "services", name: "Services", path: "/services", visible: true },
  { id: "about", name: "About", path: "/about", visible: true },
  { id: "gallery", name: "Gallery", path: "/gallery", visible: true },
  { id: "reviews", name: "Reviews", path: "/reviews", visible: true },
  { id: "contact", name: "Contact", path: "/contact", visible: true },
];

export default function WebsiteEditorPage() {
  const [sections, setSections] = useState(initialSections);
  const [pages, setPages] = useState(initialPages);
  const [selectedId, setSelectedId] = useState("hero");
  const [activeTab, setActiveTab] = useState("content");
  const [siteName, setSiteName] = useState("JB's Power Washing");
  const [tagline, setTagline] = useState("Professional exterior cleaning");
  const [primaryColor, setPrimaryColor] = useState("#2563eb");
  const [announcement, setAnnouncement] = useState("");
  const [seoTitle, setSeoTitle] = useState(
    "JB's Power Washing | Pittsburgh, PA",
  );
  const [seoDescription, setSeoDescription] = useState(
    "Professional residential and commercial power washing in Pittsburgh, Pennsylvania.",
  );
  const [saved, setSaved] = useState(false);
  const [previewMode, setPreviewMode] = useState("desktop");
  const [showPublishInfo, setShowPublishInfo] = useState(false);

  const selected = useMemo(
    () => sections.find((section) => section.id === selectedId) || sections[0],
    [sections, selectedId],
  );

  function updateSelected(field, value) {
    setSections((current) =>
      current.map((section) =>
        section.id === selectedId ? { ...section, [field]: value } : section,
      ),
    );
    setSaved(false);
  }

  function toggleSection(id) {
    setSections((current) =>
      current.map((section) =>
        section.id === id ? { ...section, visible: !section.visible } : section,
      ),
    );
    setSaved(false);
  }

  function togglePage(id) {
    setPages((current) =>
      current.map((page) =>
        page.id === id ? { ...page, visible: !page.visible } : page,
      ),
    );
    setSaved(false);
  }

  function saveDraft() {
    setSaved(true);
  }

  return (
    <section className="website-editor-page">
      <header className="website-editor-heading">
        <div>
          <span className="ops-eyebrow">WEBSITE MANAGEMENT</span>
          <h1>Website editor</h1>
          <p>
            Shape your public website's content, structure and brand
            presentation.
          </p>
        </div>
        <div className="website-editor-heading-actions">
          <span className="website-draft-indicator">
            <span /> Draft workspace
          </span>
          <button
            className="ops-secondary-button"
            type="button"
            onClick={saveDraft}
          >
            Save draft
          </button>
          <button
            className="ops-primary-button"
            type="button"
            onClick={() => setShowPublishInfo(true)}
          >
            Publish changes
          </button>
        </div>
      </header>

      <div className="website-editor-notice">
        <span>i</span>
        <div>
          <strong>Preview environment</strong>
          <p>
            Changes are held in this editor's current session. Saving and
            publishing are demonstrations until website storage and deployment
            are connected.
          </p>
        </div>
      </div>

      {saved && (
        <div className="website-editor-feedback" role="status">
          Draft changes marked as saved in this session.
        </div>
      )}

      <div className="website-editor-workspace">
        <aside className="website-editor-sidebar">
          <div className="website-editor-sidebar-heading">
            <div>
              <span>YOUR WEBSITE</span>
              <strong>Site structure</strong>
            </div>
            <span className="website-page-count">{pages.length} pages</span>
          </div>

          <div className="website-editor-pages">
            {pages.map((page) => (
              <div className="website-page-row" key={page.id}>
                <div className="website-page-identity">
                  <span className="website-page-icon">
                    {page.id === "home" ? "⌂" : "▤"}
                  </span>
                  <div>
                    <strong>{page.name}</strong>
                    <small>{page.path}</small>
                  </div>
                </div>
                <button
                  type="button"
                  className={`website-visibility-toggle ${page.visible ? "is-visible" : ""}`}
                  onClick={() => togglePage(page.id)}
                  aria-label={`${page.visible ? "Hide" : "Show"} ${page.name} page`}
                  title={
                    page.visible
                      ? "Visible in navigation"
                      : "Hidden from navigation"
                  }
                >
                  {page.visible ? "●" : "○"}
                </button>
              </div>
            ))}
          </div>

          <div className="website-editor-sidebar-divider" />

          <div className="website-editor-sidebar-heading">
            <div>
              <span>HOME PAGE</span>
              <strong>Page sections</strong>
            </div>
            <span className="website-page-count">{sections.length}</span>
          </div>

          <div className="website-section-list">
            {sections.map((section, index) => (
              <button
                type="button"
                key={section.id}
                className={`website-section-item ${selectedId === section.id ? "is-selected" : ""}`}
                onClick={() => {
                  setSelectedId(section.id);
                  setActiveTab("content");
                }}
              >
                <span className="website-section-order">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="website-section-label">
                  <strong>{section.name}</strong>
                  <small>{section.type}</small>
                </span>
                <span
                  className={`website-section-state ${section.visible ? "is-on" : ""}`}
                >
                  {section.visible ? "On" : "Off"}
                </span>
              </button>
            ))}
          </div>
        </aside>

        <div className="website-editor-main">
          <div className="website-preview-toolbar">
            <div>
              <span className="website-preview-dot" />
              <strong>Live preview</strong>
              <small>Home page</small>
            </div>
            <div className="website-preview-controls">
              <button
                type="button"
                className={previewMode === "desktop" ? "is-active" : ""}
                onClick={() => setPreviewMode("desktop")}
                aria-label="Desktop preview"
              >
                ▣
              </button>
              <button
                type="button"
                className={previewMode === "mobile" ? "is-active" : ""}
                onClick={() => setPreviewMode("mobile")}
                aria-label="Mobile preview"
              >
                ▯
              </button>
            </div>
          </div>

          <div
            className={`website-preview-stage ${previewMode === "mobile" ? "is-mobile" : ""}`}
          >
            <div className="website-preview-browser">
              <div className="website-preview-browser-bar">
                <span />
                <span />
                <span />
                <div>jbspowerwashing.com</div>
              </div>
              <div className="website-preview-site">
                <div className="website-preview-header">
                  <div className="website-preview-brand">
                    <span>JB</span>
                    <div>
                      <strong>{siteName}</strong>
                      <small>{tagline}</small>
                    </div>
                  </div>
                  <div className="website-preview-nav">
                    {pages
                      .filter((page) => page.visible)
                      .slice(0, 5)
                      .map((page) => (
                        <span key={page.id}>{page.name}</span>
                      ))}
                  </div>
                </div>

                {announcement && (
                  <div className="website-preview-announcement">
                    {announcement}
                  </div>
                )}

                {sections
                  .filter((section) => section.visible)
                  .map((section) => (
                    <div
                      className={`website-preview-section website-preview-section--${section.id}`}
                      key={section.id}
                      style={{ "--preview-primary": primaryColor }}
                    >
                      {section.id === "hero" && (
                        <div className="website-preview-hero-art">
                          <span>EXTERIOR CLEANING</span>
                          <strong>FRESH. CLEAN. PROFESSIONAL.</strong>
                        </div>
                      )}
                      <div className="website-preview-section-content">
                        <span className="website-preview-eyebrow">
                          {section.type}
                        </span>
                        <h2>{section.title}</h2>
                        <p>{section.subtitle}</p>
                        <span className="website-preview-cta">
                          {section.button}
                        </span>
                      </div>
                    </div>
                  ))}

                <div className="website-preview-footer">
                  <strong>{siteName}</strong>
                  <span>Pittsburgh, Pennsylvania</span>
                </div>
              </div>
            </div>
          </div>

          <div className="website-preview-caption">
            <span>Preview only</span>
            <span>Illustrative layout — not the live website</span>
          </div>
        </div>

        <aside className="website-editor-properties">
          <div className="website-properties-tabs">
            {[
              ["content", "Content"],
              ["design", "Design"],
              ["seo", "SEO"],
            ].map(([id, label]) => (
              <button
                type="button"
                key={id}
                className={activeTab === id ? "is-active" : ""}
                onClick={() => setActiveTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === "content" && (
            <div className="website-properties-content">
              <span className="website-properties-eyebrow">
                SECTION CONTENT
              </span>
              <h2>{selected.name}</h2>
              <p className="website-properties-description">
                Edit the text displayed in this section of the page preview.
              </p>

              <label className="website-property-field">
                <span>Section title</span>
                <input
                  value={selected.title}
                  onChange={(event) =>
                    updateSelected("title", event.target.value)
                  }
                />
              </label>
              <label className="website-property-field">
                <span>Description</span>
                <textarea
                  rows="4"
                  value={selected.subtitle}
                  onChange={(event) =>
                    updateSelected("subtitle", event.target.value)
                  }
                />
              </label>
              <label className="website-property-field">
                <span>Button label</span>
                <input
                  value={selected.button}
                  onChange={(event) =>
                    updateSelected("button", event.target.value)
                  }
                />
              </label>

              <div className="website-property-switch-row">
                <div>
                  <strong>Show this section</strong>
                  <small>Display it in the page preview</small>
                </div>
                <button
                  type="button"
                  className={`website-switch ${selected.visible ? "is-on" : ""}`}
                  onClick={() => toggleSection(selected.id)}
                  aria-pressed={selected.visible}
                >
                  <span />
                </button>
              </div>
            </div>
          )}

          {activeTab === "design" && (
            <div className="website-properties-content">
              <span className="website-properties-eyebrow">
                BRAND & APPEARANCE
              </span>
              <h2>Site identity</h2>
              <label className="website-property-field">
                <span>Business name</span>
                <input
                  value={siteName}
                  onChange={(event) => {
                    setSiteName(event.target.value);
                    setSaved(false);
                  }}
                />
              </label>
              <label className="website-property-field">
                <span>Tagline</span>
                <input
                  value={tagline}
                  onChange={(event) => {
                    setTagline(event.target.value);
                    setSaved(false);
                  }}
                />
              </label>
              <label className="website-property-field">
                <span>Primary brand colour</span>
                <div className="website-color-control">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(event) => {
                      setPrimaryColor(event.target.value);
                      setSaved(false);
                    }}
                  />
                  <code>{primaryColor.toUpperCase()}</code>
                </div>
              </label>
              <label className="website-property-field">
                <span>Announcement bar</span>
                <input
                  value={announcement}
                  onChange={(event) => {
                    setAnnouncement(event.target.value);
                    setSaved(false);
                  }}
                  placeholder="Optional announcement..."
                />
              </label>
              <div className="website-property-help">
                Brand settings update the preview only. Your existing public
                site remains unchanged.
              </div>
            </div>
          )}

          {activeTab === "seo" && (
            <div className="website-properties-content">
              <span className="website-properties-eyebrow">
                SEARCH VISIBILITY
              </span>
              <h2>Search appearance</h2>
              <label className="website-property-field">
                <span>Page title</span>
                <input
                  value={seoTitle}
                  onChange={(event) => {
                    setSeoTitle(event.target.value);
                    setSaved(false);
                  }}
                  maxLength={70}
                />
                <small>{seoTitle.length}/70 characters</small>
              </label>
              <label className="website-property-field">
                <span>Meta description</span>
                <textarea
                  rows="5"
                  value={seoDescription}
                  onChange={(event) => {
                    setSeoDescription(event.target.value);
                    setSaved(false);
                  }}
                  maxLength={180}
                />
                <small>{seoDescription.length}/180 characters</small>
              </label>
              <div className="website-seo-preview">
                <span>SEARCH RESULT PREVIEW</span>
                <strong>{seoTitle || "Your page title"}</strong>
                <p>
                  {seoDescription || "Your page description will appear here."}
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>

      {showPublishInfo && (
        <DashboardModalOverlay
          className="website-publish-overlay"
          onClose={() => setShowPublishInfo(false)}
        >
          <div className="website-publish-dialog">
            <span className="website-publish-icon">↗</span>
            <h2>Publishing isn't connected yet</h2>
            <p>
              Your edits are available in this preview session, but this
              workspace isn't connected to the live website deployment service.
            </p>
            <div className="website-publish-checklist">
              <span>✓ Content editor ready</span>
              <span>✓ Preview controls ready</span>
              <span>○ Website storage and deployment required</span>
            </div>
            <button
              type="button"
              className="ops-primary-button"
              onClick={() => setShowPublishInfo(false)}
            >
              Back to editor
            </button>
          </div>
        </DashboardModalOverlay>
      )}
    </section>
  );
}
