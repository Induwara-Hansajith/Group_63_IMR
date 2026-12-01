import { useCallback, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Sparkles } from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ToastNotification from "./components/ToastNotification";

const routeTitles = {
    "/dashboard": "Your workspace",
    "/projects": "Browse projects",
    "/projects/new": "Post a project",
    "/projects/mine": "My projects",
    "/proposals": "My proposals",
    "/assignments": "My assignments",
    "/services": "Service packages",
    "/payments": "Payments",
    "/reports": "Reports & analytics",
    "/talent": "Discover talent",
    "/admin/users": "User management",
    "/settings": "Settings",
};

function ComingSoonPage({ title }) {
    const { user } = useAuth();
    const displayName = user?.displayName?.split(" ")[0] || "there";

    return (
        <section className="animate-fadeInUp mx-auto max-w-4xl">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="relative overflow-hidden bg-gradient-to-br from-teal-700 via-teal-600 to-indigo-700 px-7 py-10 text-white sm:px-10 sm:py-12">
                    <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                    <div className="relative">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">
                            <Sparkles size={14} />
                            Marketplace workspace
                        </span>
                        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
                        <p className="mt-3 max-w-2xl text-sm leading-6 text-teal-50 sm:text-base">
                            Welcome back, {displayName}. This section will be ready as the marketplace modules are added.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-100 text-teal-700">
                            <BriefcaseBusiness size={19} />
                        </div>
                        <h2 className="mt-4 font-semibold text-slate-900">A better way to work</h2>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            Find projects, collaborate with talented people, and keep every milestone organized.
                        </p>
                    </div>
                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-100 text-indigo-700">
                            <Sparkles size={19} />
                        </div>
                        <h2 className="mt-4 font-semibold text-slate-900">Designed for your role</h2>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            Use the demo role switcher in the navigation bar to preview freelancer, client, and admin workspaces.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 px-6 py-5 sm:px-8">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                    >
                        Explore marketplace <ArrowRight size={16} />
                    </Link>
                    <span className="text-sm text-slate-500">Feature pages will be connected in upcoming batches.</span>
                </div>
            </div>
        </section>
    );
}

function LandingShell() {
    const { user } = useAuth();

    return (
        <main className="animate-fadeInUp mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
            <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-700 via-teal-600 to-indigo-700 px-6 py-14 text-white shadow-xl sm:px-12 sm:py-20">
                <div className="animate-mesh absolute -right-12 -top-24 h-80 w-80 rounded-full bg-teal-300/25 blur-3xl" />
                <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-300/20 blur-3xl" />
                <div className="relative max-w-3xl">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-teal-50">
                        <Sparkles size={14} />
                        The smarter freelance marketplace
                    </span>
                    <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
                        Great work happens when the right people meet.
                    </h1>
                    <p className="mt-5 max-w-2xl text-base leading-7 text-teal-50 sm:text-lg">
                        Discover exceptional talent, find meaningful projects, and move your work forward with confidence.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            to="/projects"
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-teal-800 shadow-sm transition hover:bg-teal-50"
                        >
                            Explore projects <ArrowRight size={17} />
                        </Link>
                        {!user && (
                            <Link
                                to="/register"
                                className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                            >
                                Create your account
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            <section className="mt-8 grid gap-4 sm:grid-cols-3">
                {[
                    ["10k+", "Independent professionals"],
                    ["2.4k+", "Projects delivered"],
                    ["4.9 / 5", "Average client rating"],
                ].map(([value, label]) => (
                    <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
                        <p className="text-2xl font-bold tracking-tight text-slate-900">{value}</p>
                        <p className="mt-1 text-sm text-slate-500">{label}</p>
                    </div>
                ))}
            </section>

            <section className="mt-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <p className="text-sm font-semibold text-teal-700">A great place to start</p>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Explore your workspace</h2>
                </div>
                <Link to="/dashboard" className="text-sm font-semibold text-teal-700 hover:text-teal-800">
                    Go to dashboard <span aria-hidden="true">→</span>
                </Link>
            </section>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                    ["Browse projects", "/projects", "Find work that fits your skills and goals."],
                    ["Discover talent", "/talent", "Meet independent professionals for your next project."],
                    ["View services", "/services", "Explore ready-to-book freelance packages."],
                ].map(([title, to, description]) => (
                    <Link
                        key={to}
                        to={to}
                        className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                    >
                        <h3 className="font-semibold text-slate-900 group-hover:text-teal-700">{title}</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
                    </Link>
                ))}
            </div>
        </main>
    );
}

function AppLayout() {
    const location = useLocation();
    const isAuthRoute = ["/login", "/register"].includes(location.pathname);
    const [toast, setToast] = useState(null);

    const showToast = useCallback((message, type = "info") => {
        setToast({ message, type, id: Date.now() });
    }, []);

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar onSearch={(query) => {
                window.location.href = `/projects?q=${encodeURIComponent(query)}`;
            }} />
            <div className="mx-auto flex min-h-[calc(100vh-72px)] max-w-[1600px]">
                {!isAuthRoute && location.pathname !== "/" && <Sidebar />}
                <main className="min-w-0 flex-1">
                    <div className={isAuthRoute ? "mx-auto max-w-7xl px-4 py-10 sm:px-6" : "px-4 py-6 sm:px-6 lg:px-8 lg:py-8"}>
                        <Routes>
                            <Route path="/" element={<LandingShell />} />
                            <Route path="/login" element={<ComingSoonPage title="Sign in" />} />
                            <Route path="/register" element={<ComingSoonPage title="Create your account" />} />
                            {Object.entries(routeTitles).map(([path, title]) => (
                                <Route key={path} path={path} element={<ComingSoonPage title={title} />} />
                            ))}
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