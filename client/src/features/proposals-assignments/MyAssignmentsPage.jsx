// FILE: client/src/features/proposals-assignments/MyAssignmentsPage.jsx
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Calendar, FolderKanban, Star } from "lucide-react";
import { Link } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import ReviewModal from "../payments-reviews-reports/ReviewModal";
import { formatCurrencyAmount } from "../projects/projects.api";
import { getMyAssignments } from "./proposalAssignments.api";

const STATUS_TABS = [
    { value: "all", label: "All" },
    { value: "assigned", label: "Assigned" },
    { value: "in_progress", label: "In progress" },
    { value: "submitted", label: "Submitted" },
    { value: "completed", label: "Completed" },
];

export default function MyAssignmentsPage({ onNotify }) {
    const { user } = useAuth();
    const [loadState, setLoadState] = useState({
        loaded: false,
        assignments: [],
    });
    const [statusFilter, setStatusFilter] = useState("all");
    const [reviewTarget, setReviewTarget] = useState(null);

    const loading = !loadState.loaded;
    const assignments = loadState.assignments;

    function setAssignments(updater) {
        setLoadState((prev) => ({
            ...prev,
            assignments: typeof updater === "function" ? updater(prev.assignments) : updater,
        }));
    }

    useEffect(() => {
        let active = true;
        getMyAssignments()
            .then((data) => {
                if (active) setLoadState({ loaded: true, assignments: Array.isArray(data) ? data : [] });
            })
            .catch(() => {
                if (active) setLoadState({ loaded: true, assignments: [] });
            });
        return () => {
            active = false;
        };
    }, []);

    const filtered = useMemo(() => {
        return assignments.filter((item) => {
            if (statusFilter !== "all" && item.status?.toLowerCase() !== statusFilter) return false;
            return true;
        });
    }, [assignments, statusFilter]);

    return (
        <main className="animate-fadeInUp mx-auto max-w-6xl space-y-6">
            <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-sm font-semibold text-teal-700">Active work & contracts</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">My assignments</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Monitor milestones, submit deliverables, and leave feedback once work is signed off.
                    </p>
                </div>
                <Link
                    to="/payments"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                    View payments <ArrowRight size={15} />
                </Link>
            </header>

            <div className="flex gap-2 overflow-x-auto pb-1">
                {STATUS_TABS.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => setStatusFilter(tab.value)}
                        className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                            statusFilter === tab.value
                                ? "bg-teal-700 text-white"
                                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <section className="grid gap-5 md:grid-cols-2">
                {loading ? (
                    Array.from({ length: 2 }, (_, idx) => (
                        <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6">
                            <div className="skeleton h-6 w-2/3" />
                            <div className="skeleton mt-3 h-4 w-1/2" />
                            <div className="skeleton mt-5 h-3 w-full" />
                        </div>
                    ))
                ) : filtered.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center md:col-span-2">
                        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                            <FolderKanban size={22} />
                        </div>
                        <h2 className="mt-4 text-lg font-bold text-slate-900">No assignments in this view</h2>
                        <p className="mt-2 text-sm text-slate-500">
                            Accepted proposals automatically become trackable assignments here.
                        </p>
                        <Link
                            to="/projects"
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                        >
                            Explore marketplace
                        </Link>
                    </div>
                ) : (
                    filtered.map((assignment) => {
                        const milestones = assignment.milestones || [];
                        const doneCount = milestones.filter((m) => m.completed).length;
                        const statusProgressMap = {
                            completed: 100,
                            submitted: 80,
                            in_progress: 50,
                            assigned: 15,
                            cancelled: 0,
                        };
                        const progress = milestones.length
                            ? Math.round((doneCount / milestones.length) * 100)
                            : (statusProgressMap[assignment.status] ?? 25);
                        const counterparty =
                            user?.role === "client" ? assignment.freelancerName : assignment.clientName;

                        return (
                            <article
                                key={assignment.id}
                                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-200 hover:shadow-md"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <StatusBadge status={assignment.status} />
                                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                            <Calendar size={13} />
                                            Due {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : "TBD"}
                                        </span>
                                    </div>

                                    <Link
                                        to={`/assignments/${assignment.id}`}
                                        className="mt-3 block text-lg font-bold text-slate-900 transition hover:text-teal-700"
                                    >
                                        {assignment.projectTitle}
                                    </Link>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {user?.role === "client" ? "Freelancer: " : "Client: "}
                                        <strong className="font-semibold text-slate-700">{counterparty || "Partner"}</strong>
                                    </p>

                                    <div className="mt-5">
                                        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                                            <span>
                                                {milestones.length
                                                    ? `Milestones (${doneCount}/${milestones.length})`
                                                    : "Assignment progress"}
                                            </span>
                                            <span className="font-semibold text-slate-700">{progress}%</span>
                                        </div>
                                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-teal-600 transition-all duration-300"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                    <div>
                                        <p className="text-xs text-slate-400">Contract value</p>
                                        <p className="text-base font-bold text-slate-900">
                                            {formatCurrencyAmount(assignment.agreedAmount, assignment.currency)}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {assignment.status === "completed" && !assignment.reviewed && (
                                            <button
                                                type="button"
                                                onClick={() => setReviewTarget(assignment)}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                                            >
                                                <Star size={14} className="fill-amber-400 text-amber-500" /> Leave review
                                            </button>
                                        )}
                                        <Link
                                            to={`/assignments/${assignment.id}`}
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                                        >
                                            Open tracker <ArrowRight size={14} />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        );
                    })
                )}
            </section>

            <ReviewModal
                open={Boolean(reviewTarget)}
                assignment={reviewTarget}
                onClose={() => setReviewTarget(null)}
                onNotify={onNotify}
                onSubmitted={() => {
                    if (reviewTarget) {
                        setAssignments((current) =>
                            current.map((item) =>
                                item.id === reviewTarget.id ? { ...item, reviewed: true } : item,
                            ),
                        );
                    }
                    setReviewTarget(null);
                }}
            />
        </main>
    );
}
