import {
  cloneElement,
  isValidElement,
  useLayoutEffect,
} from "react";
import { createPortal } from "react-dom";

let activeOverlayCount = 0;
let previousBodyOverflow = "";
let previousBodyPaddingRight = "";
let previousDocumentOverflow = "";

function lockPageScroll() {
  if (activeOverlayCount === 0) {
    previousBodyOverflow = document.body.style.overflow;
    previousBodyPaddingRight = document.body.style.paddingRight;
    previousDocumentOverflow = document.documentElement.style.overflow;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const bodyPaddingRight =
      Number.parseFloat(window.getComputedStyle(document.body).paddingRight) ||
      0;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${
        bodyPaddingRight + scrollbarWidth
      }px`;
    }
  }

  activeOverlayCount += 1;

  return () => {
    activeOverlayCount = Math.max(0, activeOverlayCount - 1);

    if (activeOverlayCount === 0) {
      document.documentElement.style.overflow = previousDocumentOverflow;
      document.body.style.overflow = previousBodyOverflow;
      document.body.style.paddingRight = previousBodyPaddingRight;
    }
  };
}

export default function DashboardModalOverlay({
  className = "",
  onClose,
  closeDisabled = false,
  children,
}) {
  useLayoutEffect(() => lockPageScroll(), []);

  if (typeof document === "undefined") return null;

  const panel = isValidElement(children)
    ? cloneElement(children, {
        children: (
          <>
            <button
              className="dashboard-modal-close"
              type="button"
              aria-label="Close dialog"
              onClick={onClose}
              disabled={closeDisabled}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="m18 6-12 12M6 6l12 12" />
              </svg>
            </button>
            <div className="dashboard-modal-panel-scroll">
              {children.props.children}
            </div>
          </>
        ),
      })
    : children;

  return createPortal(
    <div className={`dashboard-modal-overlay ${className}`.trim()}>
      {panel}
    </div>,
    document.body,
  );
}
