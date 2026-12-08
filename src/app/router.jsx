import { Route, Routes } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout.jsx";
import CustomerLayout from "../layouts/CustomerLayout.jsx";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import AuthLayout from "../layouts/AuthLayout.jsx";

import Home from "../pages/public/Home.jsx";
import Contact from "../pages/public/Contact.jsx";
import Services from "../pages/public/Services.jsx";
import About from "../pages/public/About.jsx";
import Gallery from "../pages/public/Gallery.jsx";
import Reviews from "../pages/public/Reviews.jsx";
import ServiceAreas from "../pages/public/ServiceAreas.jsx";
import FAQ from "../pages/public/FAQ.jsx";
import RequestQuote from "../pages/public/RequestQuote.jsx";
import PageTransition from "../components/common/PageTransition.jsx";

import Login from "../pages/auth/Login.jsx";
import Register from "../pages/auth/Register.jsx";
import ForgotPassword from "../pages/auth/ForgotPassword.jsx";
import ResetPassword from "../pages/auth/ResetPassword.jsx";

import DashboardHome from "../pages/dashboard/DashboardHome.jsx";
import CustomersPage from "../pages/dashboard/CustomersPage.jsx";
import QuotesPage from "../pages/dashboard/QuotesPage.jsx";
import BookingsPage from "../pages/dashboard/BookingsPage.jsx";
import CalendarPage from "../pages/dashboard/CalendarPage.jsx";
import InvoicesPage from "../pages/dashboard/InvoicesPage.jsx";
import StaffPage from "../pages/dashboard/StaffPage.jsx";
import ServicesPage from "../pages/dashboard/ServicesPage.jsx";
import PaymentsPage from "../pages/dashboard/PaymentsPage.jsx";
import ExpensesPage from "../pages/dashboard/ExpensesPage.jsx";
import InventoryPage from "../pages/dashboard/InventoryPage.jsx";
import EquipmentPage from "../pages/dashboard/EquipmentPage.jsx";
import MarketingPage from "../pages/dashboard/MarketingPage.jsx";
import AnalyticsPage from "../pages/dashboard/AnalyticsPage.jsx";
import WebsiteEditorPage from "../pages/dashboard/WebsiteEditorPage.jsx";
import SettingsPage from "../pages/dashboard/SettingsPage.jsx";

import PortalPages from "../pages/customer/PortalPages.jsx";
import PagePlaceholder from "../components/common/PagePlaceholder.jsx";
import NotFound from "../pages/errors/NotFound.jsx";
import AccessDenied from "../pages/errors/AccessDenied.jsx";

import ProtectedRoute from "../features/authentication/components/ProtectedRoute.jsx";
import GuestRoute from "../features/authentication/components/GuestRoute.jsx";
import { ROLES } from "../constants/roles.js";

import { BookingProvider } from "./providers/BookingProvider.jsx";
import { InvoiceProvider } from "./providers/InvoiceProvider.jsx";
import { DashboardNotificationsProvider } from "../features/notifications/NotificationContext.jsx";

const STAFF_ROLES = [ROLES.OWNER, ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF];

const page = (title, description, eyebrow) => (
  <PagePlaceholder title={title} description={description} eyebrow={eyebrow} />
);

export default function AppRouter() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PageTransition className="public-route-transition">
            <Home />
          </PageTransition>
        }
      />

      <Route element={<PublicLayout />}>
        <Route path="services" element={<Services />} />
        <Route path="services/:slug" element={page("Service details")} />
        <Route path="about" element={<About />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="service-areas" element={<ServiceAreas />} />
        <Route path="faq" element={<FAQ />} />
        <Route path="contact" element={<Contact />} />
        <Route path="request-quote" element={<RequestQuote />} />
      </Route>

      <Route
        element={
          <GuestRoute>
            <AuthLayout />
          </GuestRoute>
        }
      >
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
      </Route>

      <Route
        path="portal"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
            <CustomerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<PortalPages />} />
        <Route path="quotes" element={<PortalPages />} />
        <Route path="bookings" element={<PortalPages />} />
        <Route path="bookings/:id" element={<PortalPages />} />
        <Route path="invoices" element={<PortalPages />} />
        <Route path="history" element={<PortalPages />} />
        <Route path="settings" element={<PortalPages />} />
      </Route>

      <Route
        path="dashboard"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES}>
            <DashboardNotificationsProvider>
              <BookingProvider>
                <InvoiceProvider>
                  <DashboardLayout />
                </InvoiceProvider>
              </BookingProvider>
            </DashboardNotificationsProvider>
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardHome />} />
        <Route path="quotes" element={<QuotesPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="equipment" element={<EquipmentPage />} />
        <Route path="marketing" element={<MarketingPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="website" element={<WebsiteEditorPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="access-denied" element={<AccessDenied />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
