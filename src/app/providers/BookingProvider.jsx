import { createContext, useContext, useState } from "react";

const initialBookings = [
  {
    id: "BK-2026-001",
    customer: "Michael Anderson",
    email: "michael@example.com",
    phone: "+1 (555) 012-4831",
    service: "Driveway cleaning",
    address: "124 Oak Street, Austin, TX",
    date: "2026-12-05",
    time: "09:00",
    duration: 90,
    price: 180,
    status: "Confirmed",
    notes: "Customer prefers morning appointments.",
  },
  {
    id: "BK-2026-002",
    customer: "Sarah Mitchell",
    email: "sarah@example.com",
    phone: "+1 (555) 019-2240",
    service: "House washing",
    address: "82 Lakeview Drive, Austin, TX",
    date: "2026-12-05",
    time: "11:30",
    duration: 120,
    price: 320,
    status: "Scheduled",
    notes: "",
  },
  {
    id: "BK-2026-003",
    customer: "James Wilson",
    email: "james@example.com",
    phone: "+1 (555) 016-8302",
    service: "Commercial building washing",
    address: "450 Commerce Avenue, Austin, TX",
    date: "2026-12-06",
    time: "08:00",
    duration: 240,
    price: 850,
    status: "In Progress",
    notes: "Access through the rear service entrance.",
  },
  {
    id: "BK-2026-004",
    customer: "Robert Taylor",
    email: "robert@example.com",
    phone: "+1 (555) 018-7721",
    service: "Concrete cleaning",
    address: "600 Market Street, Austin, TX",
    date: "2026-12-07",
    time: "13:00",
    duration: 120,
    price: 260,
    status: "Completed",
    notes: "",
  },
  {
    id: "BK-2026-005",
    customer: "Olivia Brown",
    email: "olivia@example.com",
    phone: "+1 (555) 011-6723",
    service: "Patio cleaning",
    address: "37 Pine Court, Austin, TX",
    date: "2026-12-08",
    time: "10:00",
    duration: 60,
    price: 95,
    status: "Cancelled",
    notes: "Customer requested cancellation.",
  },
];

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState(initialBookings);

  return (
    <BookingContext.Provider value={{ bookings, setBookings }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error("useBookings must be used inside BookingProvider.");
  }

  return context;
}
