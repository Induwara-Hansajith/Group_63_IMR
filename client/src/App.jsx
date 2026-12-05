import { useCallback, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ToastNotification from "./components/ToastNotification";
import LandingPage from "./features/accounts/LandingPage";
import LoginPage from "./features/accounts/LoginPage";
import RegisterPage from "./features/accounts/RegisterPage";
import DashboardPage from "./features/accounts/DashboardPage";
import FreelancerProfilePage from "./features/accounts/FreelancerProfilePage";
import ClientProfilePage from "./features/accounts/ClientProfilePage";
import TalentDirectoryPage from "./features/accounts/TalentDirectoryPage";
import AdminUsersPage from "./features/accounts/AdminUsersPage";
import BrowseProjectsPage from "./features/projects/BrowseProjectsPage";
import PostProjectPage from "./features/projects/PostProjectPage";
import ProjectDetailsPage from "./features/projects/ProjectDetailsPage";
import MyProposalsPage from "./features/proposals-assignments/MyProposalsPage";
import MyAssignmentsPage from "./features/proposals-assignments/MyAssignmentsPage";
import AssignmentTrackerPage from "./features/proposals-assignments/AssignmentTrackerPage";
import ServicePackagesPage from "./features/skills-services/ServicePackagesPage";
import SkillsManager from "./features/skills-services/SkillsManager";
import PaymentsPage from "./features/payments-reviews-reports/PaymentsPage";
import ReportsAnalyticsPage from "./features/payments-reviews-reports/ReportsAnalyticsPage";

function FreelancerProfileRoute() {
  const { userId } = useParams();
  return <FreelancerProfilePage userId={userId} />;
}

function ClientProfileRoute() {
  const { userId } = useParams();
  return <ClientProfilePage userId={userId} />;
}

function AccountSettingsPage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Sign in required</h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in to view or edit your freelancer or client profile.
        </p>
        <Link
          to="/login"
          className="mt-5 inline-flex rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Sign in
        </Link>
      </section>
    );
  }

  if (user.role === "client") {
    return <ClientProfilePage />;
  }

  if (user.role === "admin" || user.role === "manager") {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{user.displayName}</h1>
            <p className="text-sm capitalize text-slate-500">{user.role} account</p>
          </div>
        </div>
        <dl className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Email</dt>
            <dd className="font-medium text-slate-900">{user.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Role</dt>
            <dd className="font-medium capitalize text-slate-900">{user.role}</dd>
          </div>
        </dl>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/admin/users" className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">
            User management
          </Link>
          <Link to="/reports" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            View reports
          </Link>
        </div>
      </section>
    );
  }

  return <FreelancerProfilePage />;
}

function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthRoute = ["/login", "/register"].includes(location.pathname);
  const isLandingRoute = location.pathname === "/";
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "info") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        onSearch={(query) => {
          navigate(`/projects?q=${encodeURIComponent(query)}`);
        }}
      />
      <div className={isLandingRoute ? "" : "mx-auto flex min-h-[calc(100vh-72px)] max-w-[1600px]"}>
        {!isAuthRoute && !isLandingRoute && <Sidebar />}
        <main className="min-w-0 flex-1">
          <div
            className={
              isLandingRoute
                ? ""
                : isAuthRoute
                  ? "mx-auto max-w-7xl px-4 py-10 sm:px-6"
                  : "px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
            }
          >
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/settings" element={<AccountSettingsPage />} />
              <Route path="/profile" element={<AccountSettingsPage />} />
              <Route path="/freelancers/:userId" element={<FreelancerProfileRoute />} />
              <Route path="/clients/:userId" element={<ClientProfileRoute />} />
              <Route path="/talent" element={<TalentDirectoryPage />} />
              <Route path="/admin/users" element={<AdminUsersPage onNotify={showToast} />} />
              <Route path="/projects" element={<BrowseProjectsPage key="all" />} />
              <Route path="/projects/new" element={<PostProjectPage onNotify={showToast} />} />
              <Route path="/projects/mine" element={<BrowseProjectsPage key="mine" mineOnly />} />
              <Route path="/projects/:id" element={<ProjectDetailsPage onNotify={showToast} />} />
              <Route path="/proposals" element={<MyProposalsPage onNotify={showToast} />} />
              <Route path="/assignments" element={<MyAssignmentsPage onNotify={showToast} />} />
              <Route path="/assignments/:id" element={<AssignmentTrackerPage onNotify={showToast} />} />
              <Route path="/services" element={<ServicePackagesPage />} />
              <Route path="/skills" element={<SkillsManager />} />
              <Route path="/payments" element={<PaymentsPage onNotify={showToast} />} />
              <Route path="/reports" element={<ReportsAnalyticsPage onNotify={showToast} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
      <ToastNotification
        key={toast?.id ?? "empty-toast"}
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
      <span className="sr-only" aria-live="polite">
        {toast?.message ?? ""}
      </span>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </BrowserRouter>
  );
}