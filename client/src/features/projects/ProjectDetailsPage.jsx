// FILE: client/src/features/projects/ProjectDetailsPage.jsx
import { useEffect, useState } from "react";
import {
    ArrowLeft,
    Award,
    Building2,
    Calendar,
    CheckCircle2,
    Clock3,
    FolderKanban,
    ShieldCheck,
    Star,
    Trash2,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import ProjectProposalsPanel from "../proposals-assignments/ProjectProposalsPanel";
import SubmitProposalForm from "../proposals-assignments/SubmitProposalForm";
import { formatCurrencyAmount, getProjectById, updateProject } from "./projects.api";

export default function ProjectDetailsPage({ onNotify }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [dataState, setDataState] = useState({
        loadedId: null,
        project: null,
        error: "",
    });
    const [cancelModalOpen, setCancelModalOpen] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    const loading = dataState.loadedId !== String(id);
    const { project, error } = dataState;

    function setProject(updater) {
        setDataState((prev) => ({
            ...prev,
            project: typeof updater === "function" ? updater(prev.project) : updater,
        }));
    }

    useEffect(() => {
        let active = true;
        getProjectById(id)
            .then((data) => {
                if (!active) return;
                setDataState({ loadedId: String(id), project: data, error: "" });
            })
            .catch((err) => {
                if (!active) return;
                setDataState({
                    loadedId: String(id),
                    project: null,
                    error: err.message || "Could not load project details.",
                });
            });
        return () => {
            active = false;
        };
    }, [id]);

    const isOwner = Boolean(
        user &&
            project &&
            (user.role === "admin" ||
                (user.role === "client" &&
                    (!project.clientId || String(project.clientId) === String(user.userId)))),
    );
    const isFreelancer = !user || user.role === "freelancer";

    async function handleCancelProject() {
        if (!project) return;
        setCancelling(true);
        try {
            const updated = await updateProject(project.id, { status: "cancelled" });
            setProject((current) => ({ ...current, ...updated, status: "cancelled" }));
            setCancelModalOpen(false);
            onNotify?.("Project has been cancelled.", "info");
        } catch (err) {
            onNotify?.(err.message || "Could not cancel project.", "error");
        } finally {
            setCancelling(false);
        }
    }

    if (loading) {
        return (
            <main className="mx-auto max-w-6xl space-y-5">
                <div className="skeleton h-8 w-44" />
                <div className="rounded-3xl border border-slate-200 bg-white p-8">
                    <div className="skeleton h-9 w-3/4" />
                    <div className="skeleton mt-4 h-5 w-1/2" />
                    <div className="skeleton mt-6 h-32 w-full" />
                </div>
            </main>
        );
    }

    if (error || !project) {
        return (
            <main className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <h1 className="text-2xl font-bold text-slate-900">Project not found</h1>
                <p className="mt-2 text-sm text-slate-500">
                    {error || "The project you requested may have been removed or is unavailable."}
                </p>
                <Link
                    to="/projects"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                >
                    <ArrowLeft size={16} /> Browse all projects
                </Link>
            </main>
        );
    }

    return (
        <main className="animate-fadeInUp mx-auto max-w-6xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    to="/projects"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-teal-700"
                >
                    <ArrowLeft size={16} /> Back to projects
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                    {project.assignmentId && (
                        <Link
                            to={`/assignments/${project.assignmentId}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                        >
                            <FolderKanban size={15} /> Open assignment tracker
                        </Link>
                    )}
                    {isOwner && project.status === "open" && (
                        <button
                            type="button"
                            onClick={() => setCancelModalOpen(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                        >
                            <Trash2 size={14} /> Cancel project
                        </button>
                    )}
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                <div className="space-y-6">
                    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                {project.category || "General"}
                            </span>
                            <StatusBadge status={project.status} />
                            <span className="text-xs text-slate-400">
                                Posted {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : "-"}
                            </span>
                        </div>

                        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            {project.title}
                        </h1>

                        <div className="mt-5 flex flex-wrap gap-4 border-y border-slate-100 py-4 text-sm text-slate-600">
                            <span className="inline-flex items-center gap-1.5">
                                <Clock3 size={16} className="text-teal-700" />
                                {project.duration || "Flexible timeline"}
                            </span>
                            {project.deadline && (
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar size={16} className="text-teal-700" />
                                    Target: {new Date(project.deadline).toLocaleDateString()}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1.5 capitalize">
                                <Award size={16} className="text-teal-700" />
                                {project.experienceLevel || "Intermediate"} level
                            </span>
                        </div>

                        <div className="mt-6">
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Project overview</h2>
                            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">
                                {project.description}
                            </p>
                        </div>

                        {Array.isArray(project.deliverables) && project.deliverables.length > 0 && (
                            <div className="mt-7">
                                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Expected deliverables</h2>
                                <ul className="mt-3 space-y-2.5">
                                    {project.deliverables.map((item, idx) => (
                                        <li
                                            key={idx}
                                            className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm text-slate-700"
                                        >
                                            <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-teal-600" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="mt-7">
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Required skills</h2>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {(project.skills || []).map((skill) => (
                                    <span
                                        key={skill}
                                        className="rounded-full border border-teal-100 bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-teal-800"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </section>

                    {isOwner && (
                        <ProjectProposalsPanel
                            projectId={project.id}
                            project={project}
                            onNotify={onNotify}
                            onAccepted={(assignment) => {
                                setProject((current) => ({
                                    ...current,
                                    status: "in_progress",
                                    assignmentId: assignment?.id || current.assignmentId,
                                }));
                            }}
                        />
                    )}

                    {isFreelancer && project.status === "open" && (
                        <SubmitProposalForm
                            project={project}
                            onNotify={onNotify}
                            onSubmitted={() => {
                                setProject((current) => ({
                                    ...current,
                                    proposalsCount: Number(current.proposalsCount || 0) + 1,
                                }));
                            }}
                        />
                    )}
                </div>

                <aside className="space-y-4">
                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            {project.budgetType === "hourly" ? "Hourly budget" : "Fixed project budget"}
                        </p>
                        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                            {formatCurrencyAmount(project.budgetMin, project.currency)}
                            {project.budgetMax && Number(project.budgetMax) !== Number(project.budgetMin)
                                ? ` – ${formatCurrencyAmount(project.budgetMax, project.currency)}`
                                : ""}
                        </p>
                        {project.budgetType === "hourly" && (
                            <p className="mt-1 text-xs text-slate-500">Billed hourly based on tracked milestones</p>
                        )}

                        <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm text-slate-600">
                            <div className="flex items-center justify-between">
                                <span>Proposals received</span>
                                <strong className="text-slate-900">{project.proposalsCount ?? 0}</strong>
                            </div>
                            <div className="flex items-center justify-between">
                                <span>Currency</span>
                                <strong className="text-slate-900">{project.currency || "USD"}</strong>
                            </div>
                            <div className="flex items-center justify-between">
                                <span>Status</span>
                                <StatusBadge status={project.status} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-sm font-semibold text-slate-900">About the client</h2>
                        <div className="mt-4 flex items-center gap-3">
                            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700">
                                <Building2 size={21} />
                            </div>
                            <div>
                                <p className="font-semibold text-slate-900">
                                    {project.clientCompany || project.clientName || "Verified client"}
                                </p>
                                <p className="text-xs text-slate-500">{project.clientName || "Marketplace client"}</p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-2.5 text-sm text-slate-600">
                            <p className="flex items-center gap-2">
                                <Star size={15} className="fill-amber-400 text-amber-400" />
                                <strong className="text-slate-900">{Number(project.clientRating || 4.8).toFixed(1)}</strong> average client rating
                            </p>
                            <p className="flex items-center gap-2">
                                <ShieldCheck size={15} className="text-teal-600" />
                                Payment method verified
                            </p>
                        </div>

                        {project.clientId && (
                            <button
                                type="button"
                                onClick={() => navigate(`/clients/${project.clientId}`)}
                                className="mt-5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                                View client profile
                            </button>
                        )}
                    </div>
                </aside>
            </div>

            <ConfirmModal
                open={cancelModalOpen}
                title="Cancel this project?"
                message="Cancelling stops new proposals from coming in. Any pending proposals will no longer be actionable."
                confirmLabel="Cancel project"
                destructive
                loading={cancelling}
                onConfirm={handleCancelProject}
                onCancel={() => setCancelModalOpen(false)}
            />
        </main>
    );
}
