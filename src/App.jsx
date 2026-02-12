import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";
import ProtectedRoute from "./routes/ProtectedRoute";
import { SuspenseFallback } from "./components/Skeletons";
import { SettingsProvider } from "./contexts/SettingsContext";

const Home = lazy(() => import("./pages/Home"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Assets = lazy(() => import("./pages/Assets"));
const Documents = lazy(() => import("./pages/Documents"));
const Settings = lazy(() => import("./pages/Settings")); // user layout
const Notifications = lazy(() => import("./pages/Notifications")); // user layout
const Profile = lazy(() => import("./pages/Profile"));

const Admin = lazy(() => import("./pages/admin/Admin"));
const AdminDocuments = lazy(() => import("./pages/admin/DocumentsAdmin"));
const SettingsAdmin = lazy(() => import("./pages/admin/SettingsAdmin"));
const NotificationsAdmin = lazy(() =>
  import("./pages/admin/NotificationsAdmin")
);
const ProfileAdmin = lazy(() => import("./pages/admin/ProfileAdmin"));
const Analytics = lazy(() => import("./pages/Analytics"));
const InvestorsAdmin = lazy(() => import("./pages/admin/InvestorsAdmin"));
const CompaniesAdmin = lazy(() => import("./pages/admin/CompaniesAdmin"));
const NewsAdmin = lazy(() => import("./pages/admin/NewsAdmin"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));

function App() {
  return (
    <SettingsProvider>
      <I18nextProvider i18n={i18n}>
        <Router>
          <Suspense fallback={<SuspenseFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/change-password" element={<ChangePassword />} />

              {/* User area (investor-capable only). Admins need explicit investor flag */}
              <Route
                element={
                  <ProtectedRoute requiresInvestor={true} redirectTo="/" />
                }
              >
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/assets" element={<Assets />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/profile" element={<Profile />} />
              </Route>

              {/* Admin-only area */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={["admin"]} redirectTo="/" />
                }
              >
                <Route path="/admin" element={<Admin />} />
                <Route path="/documentsadmin" element={<AdminDocuments />} />
                <Route path="/settingsadmin" element={<SettingsAdmin />} />
                <Route
                  path="/notificationsadmin"
                  element={<NotificationsAdmin />}
                />
                <Route path="/profileadmin" element={<ProfileAdmin />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/investors" element={<InvestorsAdmin />} />
                <Route path="/companiesadmin" element={<CompaniesAdmin />} />
                <Route path="/newsadmin" element={<NewsAdmin />} />
              </Route>
            </Routes>
          </Suspense>
        </Router>
      </I18nextProvider>
    </SettingsProvider>
  );
}

export default App;
