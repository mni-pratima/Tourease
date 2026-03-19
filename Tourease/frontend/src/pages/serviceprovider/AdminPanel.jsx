import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, Navigate } from "react-router-dom"; // Added Navigate
import AdminHeader from "../../components/Admin/Header";
import Sidebar from "../../components/Admin/Sidebar";
import { useAuthContext } from "../../context/AuthContext";
import { 
  FaUser, FaCalendarCheck, 
  FaGlobe, FaBox, FaTimesCircle, FaEnvelope 
} from "react-icons/fa";

const AdminPanel = () => {
  const { authUser } = useAuthContext();
  const [currentView, setCurrentView] = useState("dashboard");
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalDestinations: 0,
    totalPackages: 0,
    canceledBookings: 0,
    totalMessages: 0,
  });

  // 1. LOADING GUARD: Wait for context to sync with LocalStorage
  if (authUser === undefined) return null;

  // 2. STABLE REDIRECT: Use a direct return instead of useEffect
  // This stops the "flash" and "blank page" immediately
  if (!authUser || (authUser.role !== "admin" && authUser.role !== "serviceprovider")) {
    return <Navigate to="/" replace />;
  }

  // 3. FETCH STATS (Runs only if the guard above passes)
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const res = await fetch("/api/admin/dashboard", { credentials: "include" });
        const data = await res.json();
        if (res.ok) setStats(data);
      } catch (error) {
        console.error("Fetch error:", error);
      }
    };
    fetchDashboardStats();
  }, []);

  const dashboardStats = useMemo(() => [
    { title: "Users", value: stats.totalUsers, bgColor: "bg-red-200", icon: <FaUser /> },
    { title: "Bookings", value: stats.totalBookings, bgColor: "bg-blue-200", icon: <FaCalendarCheck /> },
    { title: "Destinations", value: stats.totalDestinations, bgColor: "bg-lime-200", icon: <FaGlobe /> },
    { title: "Packages", value: stats.totalPackages, bgColor: "bg-purple-200", icon: <FaBox /> },
    { title: "Cancelled", value: stats.canceledBookings, bgColor: "bg-pink-200", icon: <FaTimesCircle /> },
    { title: "Enquiries", value: stats.totalMessages, bgColor: "bg-orange-200", icon: <FaEnvelope /> },
  ], [stats]);

  return (
    <div className="flex flex-col h-screen">
      <AdminHeader />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
        <main className="flex-1 p-6 bg-gray-100 overflow-y-auto">
          <h1 className="text-3xl font-semibold text-gray-700 mb-6">
            {authUser.role === "admin" ? "Admin Dashboard" : "Service Provider Dashboard"}
          </h1>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {dashboardStats.map((stat, index) => (
              <div
                key={index}
                className={`p-6 rounded-lg shadow-md flex flex-col items-center justify-center transition-transform transform hover:scale-105 ${stat.bgColor}`}
              >
                <div className="text-4xl mb-2 text-white">{stat.icon}</div>
                <h2 className="text-lg font-semibold text-white">{stat.title}</h2>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;