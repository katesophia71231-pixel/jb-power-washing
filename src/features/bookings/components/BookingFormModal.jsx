import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardModalOverlay from "../../../components/common/DashboardModalOverlay.jsx";
import { useBookings } from "../../../app/providers/BookingProvider.jsx";

const statuses = ["pending", "confirmed", "in_progress", "completed"];

function localDate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function statusLabel(status) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function transitions(status) {
  return {
    pending: ["confirmed", "cancelled"],
    confirmed: ["pending", "in_progress", "cancelled"],
    in_progress: ["confirmed", "completed", "cancelled"],
    completed: [],
    cancelled: ["pending", "confirmed"],
  }[status] || [];
}

export default function BookingFormModal({ booking = null, onClose, onSaved }) {
  const {
    customers,
    staff,
    services,
    optionsLoading,
    optionsError,
    refreshOptions,
    createBooking,
    updateBooking,
    createService,
    canManage,
  } = useBookings();
  const [form, setForm] = useState(() => ({
    customerId: booking?.customerId || "",
    serviceItems: booking?.serviceItems?.map((item) => ({
      serviceId: item.id,
      quantity: String(item.quantity),
      agreedPrice: String(item.agreedPrice),
    })) || [],
    scheduledDate: booking?.date || localDate(),
    startTime: booking?.time || "09:00",
    endTime: booking?.endTime || "10:00",
    assignedStaffId: booking?.assignedStaffId || "",
    address: booking?.serviceAddress || "",
    city: booking?.city || "",
    state: booking?.state || "",
    postalCode: booking?.postalCode || "",
    notes: booking?.notes || "",
    status: booking?.statusValue || "pending",
  }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [serviceFormOpen, setServiceFormOpen] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    basePrice: "",
    duration: "60",
  });
  const selectedCustomer = customers.find(
    (customer) => customer.id === form.customerId,
  );
  const total = useMemo(
    () =>
      form.serviceItems.reduce(
        (sum, item) =>
          sum + Number(item.quantity || 0) * Number(item.agreedPrice || 0),
        0,
      ),
    [form.serviceItems],
  );

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function setCustomer(customerId) {
    const customer = customers.find((item) => item.id === customerId);
    setForm((current) => ({
      ...current,
      customerId,
      address: customer?.address || current.address,
      city: customer?.city || current.city,
      state: customer?.state || current.state,
      postalCode: customer?.postalCode || current.postalCode,
    }));
  }

  function toggleService(service, checked) {
    setForm((current) => ({
      ...current,
      serviceItems: checked
        ? [
            ...current.serviceItems,
            {
              serviceId: service.id,
              quantity: "1",
              agreedPrice: String(service.basePrice),
            },
          ]
        : current.serviceItems.filter((item) => item.serviceId !== service.id),
    }));
  }

  function updateServiceItem(serviceId, field, value) {
    setForm((current) => ({
      ...current,
      serviceItems: current.serviceItems.map((item) =>
        item.serviceId === serviceId ? { ...item, [field]: value } : item,
      ),
    }));
  }

  async function save(event) {
    event.preventDefault();
    setError("");

    if (!form.customerId) {
      setError("Select a customer to continue.");
      return;
    }
    if (!form.serviceItems.length) {
      setError("Select at least one service.");
      return;
    }
    if (!form.scheduledDate || !form.startTime || !form.endTime) {
      setError("Set the booking date and start and end times.");
      return;
    }
    if (form.endTime <= form.startTime) {
      setError("The scheduled end time must be later than the start time.");
      return;
    }
    if (!form.address.trim()) {
      setError("Enter the service location.");
      return;
    }

    const payload = {
      ...form,
      serviceItems: form.serviceItems.map((item) => ({
        serviceId: item.serviceId,
        quantity: Number(item.quantity),
        agreedPrice: Number(item.agreedPrice),
      })),
      assignedStaffId: form.assignedStaffId || null,
    };

    setBusy(true);
    try {
      const saved = booking
        ? await updateBooking(booking.id, payload)
        : await createBooking(payload);
      onSaved(saved);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveNewService(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const service = await createService({
        ...serviceForm,
        basePrice: Number(serviceForm.basePrice),
        duration: Number(serviceForm.duration),
      });
      setForm((current) => ({
        ...current,
        serviceItems: [
          ...current.serviceItems,
          {
            serviceId: service.id,
            quantity: "1",
            agreedPrice: String(service.basePrice),
          },
        ],
      }));
      setServiceForm({ name: "", description: "", basePrice: "", duration: "60" });
      setServiceFormOpen(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const allowedStatuses = booking
    ? [
        booking.statusValue,
        ...transitions(booking.statusValue).filter((status) => status !== "cancelled"),
      ]
    : statuses;

  return (
    <DashboardModalOverlay
      className="booking-modal-backdrop"
      onClose={onClose}
      closeDisabled={busy}
    >
      <form className="booking-modal" onSubmit={save} aria-labelledby="booking-form-title">
        <div className="booking-modal-heading">
          <div>
            <span className="bookings-eyebrow">{booking ? "UPDATE RECORD" : "NEW APPOINTMENT"}</span>
            <h2 id="booking-form-title">{booking ? "Edit booking" : "Create booking"}</h2>
            <p>{booking ? `Update ${booking.bookingNumber}.` : "Add a customer job to your booking register."}</p>
          </div>
        </div>

        <div className="booking-form-grid">
          <label className="booking-field booking-field--full">
            Customer *
            <select value={form.customerId} onChange={(event) => setCustomer(event.target.value)} required>
              <option value="">Select a customer</option>
              {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}
            </select>
            {!customers.length && !optionsLoading && (
              <small>No active customers yet. Add one with the customer workflow.</small>
            )}
          </label>

          <div className="booking-field booking-field--full booking-form-helper">
            <Link to="/dashboard/customers" target="_blank" rel="noreferrer">Add a customer in a new tab</Link>
            <button type="button" onClick={() => refreshOptions().catch((requestError) => setError(requestError.message))} disabled={optionsLoading}>
              {optionsLoading ? "Refreshing…" : "Refresh customer and staff options"}
            </button>
          </div>

          <fieldset className="booking-field booking-service-field booking-field--full">
            <legend>Services *</legend>
            {services.length ? (
              <div className="booking-service-options">
                {services.map((service) => {
                  const selected = form.serviceItems.find((item) => item.serviceId === service.id);
                  return (
                    <div className={`booking-service-option ${selected ? "is-selected" : ""}`} key={service.id}>
                      <label>
                        <input type="checkbox" checked={Boolean(selected)} onChange={(event) => toggleService(service, event.target.checked)} />
                        <span><strong>{service.name}</strong><small>{service.estimatedDurationMinutes || 60} min · ${service.basePrice.toFixed(2)}</small></span>
                      </label>
                      {selected && (
                        <div className="booking-service-option-fields">
                          <label>Qty<input type="number" min="0.01" max="100" step="0.01" value={selected.quantity} onChange={(event) => updateServiceItem(service.id, "quantity", event.target.value)} required /></label>
                          <label>Price<input type="number" min="0" max="1000000" step="0.01" value={selected.agreedPrice} onChange={(event) => updateServiceItem(service.id, "agreedPrice", event.target.value)} required /></label>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="booking-option-empty">There are no active services in your catalog. Add a real service here to make it available for this booking.</p>
            )}
            {canManage && (
              <button type="button" className="booking-add-service-toggle" onClick={() => setServiceFormOpen((open) => !open)}>
                {serviceFormOpen ? "Close service form" : "＋ Add service to catalog"}
              </button>
            )}
            {serviceFormOpen && (
              <div className="booking-quick-service">
                <strong>Create a service</strong>
                <div className="booking-form-grid">
                  <label className="booking-field">Name<input value={serviceForm.name} onChange={(event) => setServiceForm((item) => ({ ...item, name: event.target.value }))} maxLength="150" required /></label>
                  <label className="booking-field">Base price (USD)<input type="number" min="0" step="0.01" value={serviceForm.basePrice} onChange={(event) => setServiceForm((item) => ({ ...item, basePrice: event.target.value }))} required /></label>
                  <label className="booking-field">Estimated duration (minutes)<input type="number" min="1" max="1440" value={serviceForm.duration} onChange={(event) => setServiceForm((item) => ({ ...item, duration: event.target.value }))} required /></label>
                  <label className="booking-field">Description<input value={serviceForm.description} onChange={(event) => setServiceForm((item) => ({ ...item, description: event.target.value }))} maxLength="2000" /></label>
                </div>
                <button type="button" className="booking-secondary-button" onClick={saveNewService} disabled={busy}>Save service</button>
              </div>
            )}
          </fieldset>

          <label className="booking-field booking-field--full">
            Service address *
            <input value={form.address} onChange={(event) => update("address", event.target.value)} placeholder="Street address" maxLength="300" required />
          </label>
          <label className="booking-field">City<input value={form.city} onChange={(event) => update("city", event.target.value)} maxLength="100" /></label>
          <label className="booking-field">State<input value={form.state} onChange={(event) => update("state", event.target.value)} maxLength="100" /></label>
          <label className="booking-field">Postal code<input value={form.postalCode} onChange={(event) => update("postalCode", event.target.value)} maxLength="20" /></label>
          <label className="booking-field">
            Scheduled date *
            <input type="date" value={form.scheduledDate} onChange={(event) => update("scheduledDate", event.target.value)} required />
          </label>
          <label className="booking-field">
            Start time *
            <input type="time" value={form.startTime} onChange={(event) => update("startTime", event.target.value)} required />
          </label>
          <label className="booking-field">
            End time *
            <input type="time" value={form.endTime} onChange={(event) => update("endTime", event.target.value)} required />
          </label>
          <label className="booking-field">
            Assign staff member
            <select value={form.assignedStaffId} onChange={(event) => update("assignedStaffId", event.target.value)}>
              <option value="">Unassigned</option>
              {staff.map((member) => <option key={member.id} value={member.id}>{member.name}{member.job_title ? ` · ${member.job_title}` : ""}</option>)}
            </select>
          </label>
          <label className="booking-field">
            Initial status
            <select value={form.status} onChange={(event) => update("status", event.target.value)}>
              {allowedStatuses.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}
            </select>
          </label>
          <label className="booking-field booking-field--full">
            Internal notes
            <textarea rows="3" maxLength="5000" value={form.notes} onChange={(event) => update("notes", event.target.value)} placeholder="Access instructions, customer preferences..." />
          </label>
          <div className="booking-total-preview">
            <span>Booking total</span><strong>${total.toFixed(2)}</strong>
          </div>
        </div>

        {(error || optionsError) && <p className="booking-form-error" role="alert">{error || optionsError}</p>}
        <div className="booking-modal-actions">
          <button type="button" className="booking-secondary-button" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="booking-primary-button" type="submit" disabled={busy || optionsLoading}>
            {busy ? "Saving…" : booking ? "Save changes" : "Create booking"}
          </button>
        </div>
        {selectedCustomer && <span className="booking-form-assistive">Contact: {selectedCustomer.email || selectedCustomer.phone || "No contact details"}</span>}
      </form>
    </DashboardModalOverlay>
  );
}
