// FILE: client/src/features/proposals-assignments/AssignmentTrackerPage.jsx
import { useEffect, useState } from "react";
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Circle,
    CircleDollarSign,
    ExternalLink,
    Play,
    RotateCcw,
    Send,
    Star,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import ReviewModal from "../payments-reviews-reports/ReviewModal";
import { formatCurrencyAmount } from "../projects/projects.api";
import {
    getAssignmentById,
    toggleAssignmentMilestone,
    updateAssignmentStatus,
} from "./proposalAssignments.api";

export default function AssignmentTrackerPage({ onNotify }) {
    const { id } = useParams();
    const { user } = useAuth();

    const [dataState, setDataState] = useState({
        loadedId: null,
        assignment: null,
    });
    const [busy, setBusy] = useState(false);
    const [deliverableNote, setDeliverableNote] = useState("");
    const [deliverableUrl, setDeliverableUrl] = useState("");
    const [approveModalOpen, setApproveModalOpen] = useState(false);
    const [reviewOpen, setReviewOpen] = useState(false);

    const loading = dataState.loadedId !== String(id);
    const assignment = dataState.assignment;

    function setAssignment(updater) {
        setDataState((prev) => ({
            ...prev,
            assignment: typeof updater === "function" ? updater(prev.assignment) : updater,
        }));
    }

    useEffect(() => {
        let active = true;
        getAssignmentById(id)
            .then((data) => {
                if (!active) return;
                setDataState({ loadedId: String(id), assignment: data });
                if (data?.deliverableNote) setDeliverableNote(data.deliverableNote);
                if (data?.deliverableUrl) setDeliverableUrl(data.deliverableUrl);
            })
            .catch(() => {
                if (!active) return;
                setDataState({ loadedId: String(id), assignment: null });
            });
        return () => {
            active = false;
        };
    }, [id]);

    const isClient = user?.role === "client" || user?.role === "admin";
    const isFreelancer = !user || user.role === "freelancer";

    async function handleStatusUpdate(nextStatus, extra = {}) {
        if (!assignment) return;
        setBusy(true);
        try {
            const updated = await updateAssignmentStatus(assignment.id, {
                status: nextStatus,
                ...extra,
            });
            setAssignment((current) => ({
                ...current,
                ...updated,
                projectTitle: updated?.projectTitle || current?.projectTitle,
                clientName: updated?.clientName || current?.clientName,
                freelancerName: updated?.freelancerName || current?.freelancerName,
                agreedAmount: updated?.agreedAmount || current?.agreedAmount,
                currency: updated?.currency || current?.currency,
                deliverableNote: extra.deliverableNote ?? current?.deliverableNote,
                deliverableUrl: extra.deliverableUrl ?? current?.deliverableUrl,
                timeline:
                    updated?.timeline && updated.timeline.length >= (current?.timeline || []).length
                        ? updated.timeline
                        : current?.timeline || [],
                status: nextStatus,
            }));
            setApproveModalOpen(false);
            onNotify?.(`Assignment marked as ${nextStatus.replaceAll("_", " ")}.`, "success");
        } catch (err) {
            onNotify?.(err.message || "Could not update assignment status.", "error");
        } finally {
            setBusy(false);
        }
    }

    async function handleMilestoneToggle(milestoneId) {
        if (!assignment || assignment.status === "completed") return;
        try {
            const updated = await toggleAssignmentMilestone(assignment.id, milestoneId);
            if (updated) {
                setAssignment(updated);
            }
        } catch (err) {
            onNotify?.(err.message || "Could not update milestone.", "error");
        }
    }

    async function handleSubmitDeliverables(event) {
        event.preventDefault();
        if (!deliverableNote.trim()) {
            onNotify?.("Add a short summary of your delivered work before submitting.", "error");
            return;
        }
        await handleStatusUpdate("submitted", {
            deliverableNote: deliverableNote.trim(),
            deliverableUrl: deliverableUrl.trim() || undefined,
        });
    }

    if (loading) {
        return (
            <main className="mx-auto max-w-6xl space-y-5">
                <div className="skeleton h-8 w-40" />
                <div className="rounded-3xl border border-slate-200 bg-white p-8">
                    <div className="skeleton h-8 w-2/3" />
                    <div className="skeleton mt-4 h-24 w-full" />
                </div>
            </main>
        );
    }

    if (!assignment) {
        return (
            <main className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <h1 className="text-2xl font-bold text-slate-900">Assignment not found</h1>
                <p className="mt-2 text-sm text-slate-500">We could not locate this assignment.</p>
                <Link
                    to="/assignments"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                >
                    <ArrowLeft size={16} /> Back to assignments
                </Link>
            </main>
        );
    }

    const milestones = assignment.milestones || [];
    const completedMilestones = milestones.filter((item) => item.completed).length;
    const progress = milestones.length
        ? Math.round((completedMilestones / milestones.length) * 100)
        : assignment.status === "completed"
          ? 100
          : 0;

    return (
        <main className="animate-fadeInUp mx-auto max-w-6xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    to="/assignments"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-teal-700"
                >
                    <ArrowLeft size={16} /> Back to assignments
                </Link>
                <div className="flex flex-wrap gap-2">
                    <Link
                        to={`/projects/${assignment.projectId}`}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        View original project
                    </Link>
                    <Link
                        to="/payments"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        <CircleDollarSign size={14} className="text-teal-700" /> Payments
                    </Link>
                </div>
            </div>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <StatusBadge status={assignment.status} />
                            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                <Calendar size={13} />
                                Due {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : "Flexible"}
                            </span>
                        </div>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            {assignment.projectTitle}
                        </h1>
                        <p className="mt-2 text-sm text-slate-500">
                            Client: <strong className="text-slate-800">{assignment.clientName}</strong> · Freelancer:{" "}
                            <strong className="text-slate-800">{assignment.freelancerName}</strong>
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-100 bg-slate-50 px-5 py-4 sm:min-w-[200px] sm:text-right">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Agreed amount</p>
                        <p className="mt-1 text-2xl font-bold text-slate-900">
                            {formatCurrencyAmount(assignment.agreedAmount, assignment.currency)}
                        </p>
                        <p className="mt-1 text-xs font-medium text-teal-700">{progress}% milestones done</p>
                    </div>
                </div>

                <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                        className="h-full rounded-full bg-teal-600 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
                <div className="space-y-6">
                    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900">Milestones checklist</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Check off completed phases to keep everyone aligned.
                        </p>
                        {milestones.length === 0 ? (
                            <p className="mt-4 rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
                                No separate milestone items listed; track overall progress below.
                            </p>
                        ) : (
                        <ul className="mt-4 space-y-3">
                            {milestones.map((milestone) => (
                                <li
                                    key={milestone.id}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 transition hover:bg-slate-50"
                                >
                                    <button
                                        type="button"
                                        onClick={() => handleMilestoneToggle(milestone.id)}
                                        disabled={assignment.status === "completed"}
                                        className="flex flex-1 items-center gap-3 text-left disabled:cursor-default"
                                    >
                                        {milestone.completed ? (
                                            <CheckCircle2 size={20} className="shrink-0 text-teal-600" />
                                        ) : (
                                            <Circle size={20} className="shrink-0 text-slate-300" />
                                        )}
                                        <span
                                            className={`text-sm font-medium ${
                                                milestone.completed ? "text-slate-400 line-through" : "text-slate-800"
                                            }`}
                                        >
                                            {milestone.title}
                                        </span>
                                    </button>
                                    <span className="shrink-0 text-sm font-semibold text-slate-700">
                                        {formatCurrencyAmount(milestone.amount, assignment.currency)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        )}
                    </section>

                    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900">Deliverables & sign-off</h2>

                        {isFreelancer && assignment.status === "assigned" && (
                            <div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
                                <p className="text-sm text-slate-700">
                                    Ready to begin? Move this assignment to <strong>In Progress</strong> to notify the client.
                                </p>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleStatusUpdate("in_progress")}
                                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                                >
                                    <Play size={15} /> Start work
                                </button>
                            </div>
                        )}

                        {isFreelancer && assignment.status === "in_progress" && (
                            <form onSubmit={handleSubmitDeliverables} className="mt-4 space-y-4">
                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-medium text-slate-700">Delivery summary</span>
                                    <textarea
                                        rows={3}
                                        required
                                        value={deliverableNote}
                                        onChange={(event) => setDeliverableNote(event.target.value)}
                                        placeholder="Describe what was completed, key files included, or next steps for review..."
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                                    />
                                </label>
                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Deliverable link <span className="font-normal text-slate-400">(optional)</span>
                                    </span>
                                    <input
                                        type="url"
                                        value={deliverableUrl}
                                        onChange={(event) => setDeliverableUrl(event.target.value)}
                                        placeholder="https://figma.com/... or https://github.com/..."
                                        className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500"
                                    />
                                </label>
                                <button
                                    type="submit"
                                    disabled={busy}
                                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                                >
                                    <Send size={15} /> {busy ? "Submitting…" : "Submit for review"}
                                </button>
                            </form>
                        )}

                        {(assignment.status === "submitted" || assignment.status === "completed") && (
                            <div className="mt-4 space-y-4">
                                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        Latest submission
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-slate-700">
                                        {assignment.deliverableNote || "Final deliverables submitted for client review."}
                                    </p>
                                    {assignment.deliverableUrl && (
                                        <a
                                            href={assignment.deliverableUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
                                        >
                                            Open deliverable link <ExternalLink size={13} />
                                        </a>
                                    )}
                                </div>

                                {isClient && assignment.status === "submitted" && (
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => handleStatusUpdate("in_progress")}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                        >
                                            <RotateCcw size={15} /> Request revision
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => setApproveModalOpen(true)}
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                                        >
                                            <CheckCircle2 size={16} /> Approve & mark complete
                                        </button>
                                    </div>
                                )}

                                {assignment.status === "completed" && !assignment.reviewed && (
                                    <button
                                        type="button"
                                        onClick={() => setReviewOpen(true)}
                                        className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
                                    >
                                        <Star size={16} className="fill-amber-400 text-amber-500" /> Leave a review
                                    </button>
                                )}
                            </div>
                        )}
                    </section>
                </div>

                <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900">Activity timeline</h2>
                    <ol className="mt-5 space-y-4 border-l-2 border-slate-100 pl-4">
                        {(assignment.timeline || []).map((entry) => (
                            <li key={entry.id} className="relative">
                                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-teal-600 ring-4 ring-white" />
                                <p className="text-sm font-medium text-slate-800">{entry.label}</p>
                                <p className="mt-0.5 text-xs text-slate-400">
                                    {entry.at ? new Date(entry.at).toLocaleString() : "-"}
                                </p>
                            </li>
                        ))}
                    </ol>
                </aside>
            </div>

            <ConfirmModal
                open={approveModalOpen}
                title="Approve deliverables & complete assignment?"
                message="Marking this assignment complete confirms the work meets your requirements and unlocks final payment release and reviews."
                confirmLabel="Approve & complete"
                loading={busy}
                onConfirm={() => handleStatusUpdate("completed")}
                onCancel={() => setApproveModalOpen(false)}
            />

            <ReviewModal
                open={reviewOpen}
                assignment={assignment}
                onClose={() => setReviewOpen(false)}
                onNotify={onNotify}
                onSubmitted={() => {
                    setAssignment((current) => ({ ...current, reviewed: true }));
                    setReviewOpen(false);
                }}
            />
        </main>
    );
}
