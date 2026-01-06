import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import LeftNavigation, { NavigationItem } from "./components/LeftNavigation";
import DashboardPage from "./pages/DashboardPage";
import CommunicationPage from "./pages/CommunicationPage";
import TicketsPage from "./pages/TicketsPage";
import InsightsPage from "./pages/InsightsPage";
import SettingsPage from "./pages/SettingsPage";
import LandingPage from "./pages/LandingPage";
import { login } from "./api/auth";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedNavItem, setSelectedNavItem] = useState<NavigationItem>("dashboard");
  const location = useLocation();
  const navigate = useNavigate();
  const businessNumber = "+91-9873869099";

  const pathToNav: Record<string, NavigationItem> = {
    "/dashboard": "dashboard",
    "/tickets": "tickets",
    "/communication": "communication",
    "/insights": "insights",
    "/settings": "settings",
  };

  const navToPath: Record<NavigationItem, string> = {
    dashboard: "/dashboard",
    tickets: "/tickets",
    communication: "/communication",
    insights: "/insights",
    settings: "/settings",
  };

  // Check if user is already logged in (from localStorage)
  useEffect(() => {
    const savedAuth = localStorage.getItem("isAuthenticated");
    const savedEmail = localStorage.getItem("userEmail");
    const token = localStorage.getItem("authToken");
    if (savedAuth === "true" && savedEmail && token) {
      setIsAuthenticated(true);
    }
  }, [location.pathname]);

  const handleLogin = async (email: string, password: string) => {
    const auth = await login(email, password);
    if (!auth?.token) throw new Error("Login failed");
    setIsAuthenticated(true);
    localStorage.setItem("isAuthenticated", "true");
    localStorage.setItem("userEmail", email);
    localStorage.setItem("authToken", auth.token);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("authToken");
  };

  const handleNavSelect = (item: NavigationItem) => {
    setSelectedNavItem(item);
    navigate(navToPath[item]);
  };

  if (!isAuthenticated) {
    return <LandingPage onLogin={handleLogin} />;
  }

  return (
    <div className="h-screen grid grid-cols-[260px_1fr] bg-slate-50 overflow-hidden">
      <LeftNavigation 
        selectedItem={selectedNavItem}
        onSelectItem={handleNavSelect}
        onLogout={handleLogout}
      />
      <div className="p-6 overflow-y-auto h-screen">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/tickets" element={<TicketsPage />} />
          <Route path="/communication" element={<CommunicationPage businessNumber={businessNumber} />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/settings" element={<SettingsPage onLogout={handleLogout} />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
}
export default App;
