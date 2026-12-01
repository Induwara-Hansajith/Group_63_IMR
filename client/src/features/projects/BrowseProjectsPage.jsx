// FILE: client/src/features/projects/BrowseProjectsPage.jsx
import { useEffect, useMemo, useState } from "react";
import {
    ArrowRight,
    BriefcaseBusiness,
    Clock3,
    Filter,
    Plus,
    Search,
    Sparkles,
    Star,
    Users,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { formatCurrencyAmount, getProjects } from "./projects.api";

const CATEGORIES = ["All", "Design", "Development", "Writing", "Marketing"];
const STATUS_FILTERS = [
    { value: "all", label: "All statuses" },
    { value: "open", label: "Open" },
    { value: "in_progress", label: "In progress" },
    { value: "completed", label: "Completed" },
];

export default function BrowseProjectsPage({ mineOnly = false }) {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [query, setQuery] = useState(() => searchParams.get("q") || "");
    const [category, setCategory] = useState("All");
    const [statusFilter, setStatusFilter] = useState(mineOnly ? "all" : "open");
    const [budgetType, setBudgetType] = useState("all");
    const [sortBy, setSortBy] = useState("newest");

    useEffect(() => {
        const paramQuery = searchParams.get("q") || "";
        if (paramQuery !== query) {
            setQuery(paramQuery);
        }
        // Sync only when URL search param changes externally
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError("");

        getProjects({ mine: mineOnly })
            .then((data) => {
                if (!active) return;
                setProjects(Array.isArray(data) ? data : []);
            })
            .catch((err) => {
                if (!active) return;
                setError(err.message || "Could not load projects.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [mineOnly]);

    const filteredProjects = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        const filtered = projects.filter((project) => {
            if (mineOnly && user?.userId && project.clientId && project.clientId !== user.userId) {
                return false;
            }
            if (category !== "All" && project.category?.toLowerCase() !== category.toLowerCase()) {
                return false;
            }
            if (statusFilter !== "all" && project.status?.toLowerCase() !== statusFilter) {
                return false;
            }
            if (budgetType !== "all" && project.budgetType !== budgetType) {
                return false;
            }
            if (!normalizedQuery) return true;

            const haystack = [
                project.title,
                project.description,
                project.category,
                project.clientName,
                project.clientCompany,
                ...(project.skills || []),
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return haystack.includes(normalizedQuery);
        });

        return [...filtered].sort((a, b) => {
            if (sortBy === "budget_high") return Number(b.budgetMax || 0) - Number(a.budgetMax || 0);
            if (sortBy === "budget_low") return Number(a.budgetMin || 0) - Number(b.budgetMin || 0);
            if (sortBy === "proposals") return Number(b.proposalsCount || 0) - Number(a.proposalsCount || 0);
            return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        });
    }, [projects, mineOnly, user?.userId, category, statusFilter, budgetType, query, sortBy]);

    function handleQueryChange(value) {
        setQuery(value);
        if (value.trim()) {
            setSearchParams({ q: value });
        } else {
            setSearchParams({});
        }
    }

    function resetFilters() {
        setQuery("");
        setCategory("All");
        setStatusFilter(mineOnly ? "all" : "open");
        setBudgetType("all");
        setSortBy("newest");
        setSearchParams({});
    }

    return (
        <main className="animate-fadeInUp mx-auto max-w-7xl">
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-600 to-indigo-700 p-7 text-white sm:p-10">
                <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-teal-50">
                            <Sparkles size={14} />
                            {mineOnly ? "Client project workspace" : "Live project marketplace"}
                        </span>
                        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                            {mineOnly ? "Manage your projects" : "Find meaningful projects."}
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-teal-50 sm:text-base">
                            {mineOnly
                                ? "Review incoming proposals, track active contracts, and keep deliverables moving."
                                : "Explore vetted client briefs across design, engineering, writing, and growth."}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {user?.role === "client" || mineOnly ? (
                            <Link
                                to="/projects/new"
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-teal-800 shadow-sm transition hover:bg-teal-50"
                            >
                                <Plus size={17} /> Post a project
                            </Link>
                        ) : (
                            <Link
                                to="/proposals"
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-teal-800 shadow-sm transition hover:bg-teal-50"
                            >
                                View my proposals <ArrowRight size={16} />
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <label className="relative block flex-1">
                        <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            value={query}
                            onChange={(event) => handleQueryChange(event.target.value)}
                            placeholder="Search by project title, skill, or company"
                            aria-label="Search projects"
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                        />
                    </label>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            <Filter size={14} /> Filters
                        </span>
                        <select
                            aria-label="Filter by status"
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-500"
                        >
                            {STATUS_FILTERS.map((item) => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Filter by budget type"
                            value={budgetType}
                            onChange={(event) => setBudgetType(event.target.value)}
                            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-500"
                        >
                            <option value="all">All pricing</option>
                            <option value="fixed">Fixed price</option>
                            <option value="hourly">Hourly rate</option>
                        </select>

                        <select
                            aria-label="Sort projects"
                            value={sortBy}
                            onChange={(event) => setSortBy(event.target.value)}
                            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-500"
                        >
                            <option value="newest">Newest first</option>
                            <option value="budget_high">Highest budget</option>
                            <option value="budget_low">Lowest budget</option>
                            <option value="proposals">Most proposals</option>
                        </select>
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        {CATEGORIES.map((item) => (
                            <button
                                key={item}
                                type="button"
                                onClick={() => setCategory(item)}
                                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                                    category === item
                                        ? "bg-teal-700 text-white"
                                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                }`}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                    <p className="text-xs font-medium text-slate-500">
                        {loading ? "Loading projects…" : `${filteredProjects.length} project${filteredProjects.length === 1 ? "" : "s"} found`}
                    </p>
                </div>
            </section>

            {error && (
                <div role="alert" className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {error}
                </div>
            )}

            <section className="mt-6 space-y-4">
                {loading ? (
                    Array.from({ length: 3 }, (_, index) => (
                        <div key={index} className="rounded-2xl border border-slate-200 bg-white p-6">
                            <div className="skeleton h-6 w-2/3" />
                            <div className="skeleton mt-3 h-4 w-full" />
                            <div className="skeleton mt-2 h-4 w-4/5" />
                            <div className="mt-5 flex gap-2">
                                <div className="skeleton h-7 w-20" />
                                <div className="skeleton h-7 w-24" />
                            </div>
                        </div>
                    ))
                ) : filteredProjects.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
                        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                            <BriefcaseBusiness size={22} />
                        </div>
                        <h2 className="mt-4 text-lg font-bold text-slate-900">No matching projects</h2>
                        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                            {mineOnly
                                ? "You haven't posted any projects matching these filters yet."
                                : "Try broadening your search terms or clearing one of the active filters."}
                        </p>
                        <div className="mt-6 flex justify-center gap-3">
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Reset filters
                            </button>
                            {mineOnly && (
                                <Link
                                    to="/projects/new"
                                    className="rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                                >
                                    Post a project
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    filteredProjects.map((project) => (
                        <article
                            key={project.id}
                            className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-lg sm:p-6"
                        >
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                                            {project.category || "General"}
                                        </span>
                                        <StatusBadge status={project.status} />
                                        <span className="text-xs text-slate-400">
                                            Posted {new Date(project.createdAt || Date.now()).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <Link
                                        to={`/projects/${project.id}`}
                                        className="mt-3 block text-lg font-bold tracking-tight text-slate-900 transition group-hover:text-teal-700 sm:text-xl"
                                    >
                                        {project.title}
                                    </Link>
                                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                                        {project.description}
                                    </p>
                                </div>

                                <div className="shrink-0 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 sm:min-w-[190px] sm:text-right">
                                    <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                        {project.budgetType === "hourly" ? "Hourly rate" : "Fixed budget"}
                                    </p>
                                    <p className="mt-1 text-lg font-bold text-slate-900">
                                        {formatCurrencyAmount(project.budgetMin, project.currency)}
                                        {project.budgetMax && Number(project.budgetMax) !== Number(project.budgetMin)
                                            ? ` – ${formatCurrencyAmount(project.budgetMax, project.currency)}`
                                            : ""}
                                        {project.budgetType === "hourly" && (
                                            <span className="text-xs font-normal text-slate-500"> / hr</span>
                                        )}
                                    </p>
                                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                                        <Clock3 size={13} /> {project.duration || "Flexible timeline"}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                                {(project.skills || []).map((skill) => (
                                    <span
                                        key={skill}
                                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                                    <span className="font-semibold text-slate-700">
                                        {project.clientCompany || project.clientName || "Verified client"}
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                                        <Star size={13} className="fill-amber-400 text-amber-400" />
                                        {Number(project.clientRating || 4.8).toFixed(1)}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Users size={13} />
                                        {project.proposalsCount ?? 0} proposal{project.proposalsCount === 1 ? "" : "s"}
                                    </span>
                                </div>

                                <Link
                                    to={`/projects/${project.id}`}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                                >
                                    {mineOnly ? "Review proposals" : "View project"}
                                    <ArrowRight size={14} />
                                </Link>
                            </div>
                        </article>
                    ))
                )}
            </section>
        </main>
    );
}
