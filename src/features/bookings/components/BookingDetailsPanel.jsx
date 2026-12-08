import { useEffect, useState } from "react";
import DashboardModalOverlay from "../../../components/common/DashboardModalOverlay.jsx";
import { useBookings } from "../../../app/providers/BookingProvider.jsx";

const transitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["pending", "in_progress", "cancelled"],
  in_progress: ["confirmed", "completed", "cancelled"],
  completed: [],
  cancelled: ["pending", "confirmed"],
};

function statusLabel(status) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value) || 0);
}

function dateLabel(value) {
  if (!value) return "Not scheduled";
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function timeLabel(value) {
  if (!value) return "Not set";
  const [hour, minute] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export default function BookingDetailsPanel({ booking, onClose, onEdit }) {
  const { canManage, updateBookingStatus } = useBookings();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const allowed = transitions[booking.statusValue] || [];

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !busy) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  async function changeStatus(status) {
    setError("");
    setBusy(true);
    try {
      await updateBookingStatus(booking.id, status);
      setConfirmCancel(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <DashboardModalOverlay
      className="booking-drawer-backdrop"
      onClose={onClose}
      closeDisabled={busy}
    >
      <aside className="booking-drawer" role="dialog" aria-modal="true" aria-labelledby="booking-details-title">
        <div className="booking-drawer-heading">
          <div>
            <span className="bookings-eyebrow">BOOKING DETAILS</span>
            <h2 id="booking-details-title">{booking.bookingNumber}</h2>
          </div>
        </div>

        <span className={`booking-status booking-status--${booking.statusValue.replaceAll("_", "-")}`}>{statusLabel(booking.statusValue)}</span>

        <div className="booking-detail-section">
          <h3>Customer</h3>
          <strong>{booking.customer}</strong>
          <p>{booking.email || "No email recorded"}</p>
          <p>{booking.phone || "No phone recorded"}</p>
        </div>

        <div className="booking-detail-section">
          <h3>Services</h3>
          {booking.serviceItems.map((item) => (
            <div className="booking-detail-service" key={item.id}>
              <strong>{item.name}</strong>
              <span>{item.quantity} × {money(item.agreedPrice)}</span>
            </div>
          ))}
          <p>{booking.address || "No service address recorded"}</p>
        </div>

        <div className="booking-detail-grid">
          <div><span>Date</span><strong>{dateLabel(booking.date)}</strong></div>
          <div><span>Scheduled</span><strong>{timeLabel(booking.time)} – {timeLabel(booking.endTime)}</strong></div>
          <div><span>Duration</span><strong>{booking.duration} minutes</strong></div>
          <div><span>Job value</span><strong>{money(booking.price)}</strong></div>
        </div>

        <div className="booking-detail-section">
          <h3>Assigned staff</h3>
          <p>{booking.assignedStaff || "Unassigned"}</p>
        </div>

        <div className="booking-detail-section">
          <h3>Internal notes</h3>
          <p>{booking.notes || "No notes added."}</p>
        </div>

        {canManage && allowed.length > 0 && (
          <div className="booking-detail-section">
            <h3>Update status</h3>
            <div className="booking-status-actions">
              {allowed.filter((status) => status !== "cancelled").map((status) => (
                <button type="button" className="booking-secondary-button" key={status} disabled={busy} onClick={() => changeStatus(status)}>
                  Set {statusLabel(status)}
                </button>
              ))}
              {allowed.includes("cancelled") && (
                <button type="button" className="booking-danger-button" disabled={busy} onClick={() => setConfirmCancel(true)}>
                  Cancel booking
                </button>
              )}
            </div>
          </div>
        )}

        {error && <p className="booking-form-error" role="alert">{error}</p>}
        {confirmCancel && (
          <div className="booking-cancel-confirm" role="alertdialog" aria-modal="false" aria-labelledby="booking-cancel-title">
            <div>
              <strong id="booking-cancel-title">Cancel this booking?</strong>
              <p>The booking will remain in the register and can be reopened later.</p>
            </div>
            <div>
              <button type="button" className="booking-secondary-button" onClick={() => setConfirmCancel(false)} disabled={busy}>Keep booking</button>
              <button type="button" className="booking-danger-button" onClick={() => changeStatus("cancelled")} disabled={busy}>{busy ? "Cancelling…" : "Confirm cancellation"}</button>
            </div>
          </div>
        )}
        {canManage && (
          <div className="booking-drawer-actions">
            <button className="booking-secondary-button" onClick={onEdit} disabled={busy}>Edit booking</button>
          </div>
        )}
      </aside>
    </DashboardModalOverlay>
  );
}
