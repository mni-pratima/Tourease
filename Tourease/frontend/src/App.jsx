import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthContext } from "./context/AuthContext";

// IMPORT ALL YOUR PAGES
import LandingPage from "./pages/LandingPage";
import UserLogin from "./pages/traveler/UserLogin";
import UserProfile from "./pages/traveler/UserProfile";
import ServiceProviderLogin from "./pages/serviceprovider/ServiceProviderLogin";
import UserSignup from "./pages/traveler/UserSignup";
import UserPreferences from "./pages/traveler/UserPreference";
import ExploreNepal from "./pages/ExploreNepal";
import AdminPanel from "./pages/serviceprovider/AdminPanel";
import ManageDestinations from "./pages/serviceprovider/ManageDestination";
import AddDestination from "./pages/serviceprovider/AddDestination";
import AllDestinations from "./pages/AllDestination";
import DestinationDetails from "./pages/DestinationDetails";
import AdminManagePackages from "./pages/serviceprovider/AdminManagePackages";
import AdminAddEditPackage from "./pages/serviceprovider/AdminAddEditPackage";
import AllPackages from "./pages/traveler/AllPackages";
import PackageDetails from "./pages/traveler/PackageDetails";
import BookingPaymentForm from "./pages/traveler/BookingPaymentForm";
import UserBookings from "./pages/traveler/UserBooking";
import AdminBookings from "./pages/serviceprovider/AdminBooking";
import EditDestination from "./pages/serviceprovider/EditDestination";
import Contact from "./pages/Contact";
import AboutUs from "./pages/AboutUs";
import ManageUsers from "./pages/serviceprovider/ManageUsers";
import BookingHistory from "./pages/serviceprovider/BookingHistory";
import ManageMessages from "./pages/serviceprovider/ManageMessages";
import TermsOfUse from "./pages/TermsOfUse";
import ManagePhoto from "./pages/serviceprovider/ManagePhoto";
import ForgotPassword from "./pages/traveler/ForgotPassword";
import PrivacyPolicy from "./pages/Policy";
import ManageBills from "./pages/serviceprovider/ManageBills";
import BookingDetails from "./pages/traveler/BookingDetails";
import BookingDetailsSP from "./pages/serviceprovider/BookingDetails";

function App() {
  const { authUser } = useAuthContext();

  // 1. STABILITY CHECK: 
  // If authUser is undefined (not yet read from localStorage), return null.
  // This stops the app from redirecting while it's still "thinking."
  if (authUser === undefined) {
    return null; 
  }

  // 2. AUTHORIZATION CHECK:
  const isAuthorized = authUser?.role === "admin" || authUser?.role === "serviceprovider";

  return (
    <div>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<ExploreNepal />} />
        <Route path="/user-login" element={<UserLogin />} />
        <Route path="/user-signup" element={<UserSignup />} />
        
        {/* Redirect to Dashboard if already logged in as SP/Admin */}
        <Route
          path="/service-provider-login"
          element={!isAuthorized ? <ServiceProviderLogin /> : <Navigate to="/admin-dashboard" />}
        />
        
        <Route path="/destinations" element={<AllDestinations />} />
        <Route path="/destination/:id" element={<DestinationDetails />} />
        <Route path="/packages" element={<AllPackages />} />
        <Route path="/package/:packageId" element={<PackageDetails />} />
        <Route path="/contact-us" element={<Contact />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/terms-of-use" element={<TermsOfUse />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Traveler Private Routes */}
        <Route path="/user-profile" element={authUser ? <UserProfile /> : <Navigate to="/user-login" />} />
        <Route path="/preferences" element={authUser ? <UserPreferences /> : <Navigate to="/user-login" />} />
        <Route path="/book/:packageId" element={authUser ? <BookingPaymentForm /> : <Navigate to="/user-login" />} />
        <Route path="/my-bookings" element={authUser ? <UserBookings /> : <Navigate to="/user-login" />} />
        <Route path="/booking-details" element={authUser ? <BookingDetails /> : <Navigate to="/user-login" />} />

        {/* Admin & Service Provider Private Routes */}
        {/* Using a stable ternary for each to ensure clear routing */}
        <Route path="/admin-dashboard" element={isAuthorized ? <AdminPanel /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/destinations" element={isAuthorized ? <ManageDestinations /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/add-destination" element={isAuthorized ? <AddDestination /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/package" element={isAuthorized ? <AdminManagePackages /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/add-package" element={isAuthorized ? <AdminAddEditPackage /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/edit-package/:packageId" element={isAuthorized ? <AdminAddEditPackage /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/bookings" element={isAuthorized ? <AdminBookings /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/edit-destination/:destinationId" element={isAuthorized ? <EditDestination /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/userslist" element={isAuthorized ? <ManageUsers /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/bookinghistory" element={isAuthorized ? <BookingHistory /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/manage-messages" element={isAuthorized ? <ManageMessages /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/manage-photos" element={isAuthorized ? <ManagePhoto /> : <Navigate to="/service-provider-login" />} />
        <Route path="/admin/manage-bills" element={isAuthorized ? <ManageBills /> : <Navigate to="/service-provider-login" />} />
        <Route path="/serviceprovider/booking-details" element={isAuthorized ? <BookingDetailsSP /> : <Navigate to="/service-provider-login" />} />

        {/* Fallback */}
        <Route path="/mode" element={<LandingPage />} />
        {/* Global Fallback for 404s */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <Toaster />
    </div>
  );
}

export default App;