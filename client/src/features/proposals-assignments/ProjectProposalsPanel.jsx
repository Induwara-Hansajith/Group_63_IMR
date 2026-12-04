// FILE: client/src/features/proposals-assignments/ProjectProposalsPanel.jsx
import { useEffect, useState } from "react";
import { Check, Clock3, ExternalLink, FolderKanban, Users, X } from "lucide-react";
import { Link } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal";
import StarRating from "../../components/StarRating";
import StatusBadge from "../../components/StatusBadge";
import { formatCurrencyAmount } from "../projects/projects.api";
import { acceptProposal, getProjectProposals, rejectProposal } from "./proposalAssignments.api";

export default function ProjectProposalsPanel({ projectId, project, onAccepted, onNotify }) {
    const [loadState, setLoadState] = useState({
        loadedProjectId: null,
        proposals: [],
    });
    const [acceptTarget, setAcceptTarget] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const loading = loadState.loadedProjectId !== String(projectId);
    const proposals = loadState.proposals;

    function setProposals(updater) {
        setLoadState((prev) => ({
            ...prev,
            proposals: typeof updater === "function" ? updater(prev.proposals) : updater,
        }));
    }

    useEffect(() => {
        let active = true;
        getProjectProposals(projectId)
            .then((data) => {
                if (active) {
                    setLoadState({
                        loadedProjectId: String(projectId),
                        proposals: Array.isArray(data) ? data : [],
                    });
                }
            })
            .catch(() => {
                if (active) setLoadState({ loadedProjectId: String(projectId), proposals: [] });
            });
        return () => {
            active = false;
        };
    }, [projectId]);

    async function handleConfirmAccept() {
        if (!acceptTarget) return;
        setBusyId(acceptTarget.id);
        try {
            const result = await acceptProposal(acceptTarget.id);
            const assignment = result?.assignment;
            setProposals((current) =>
                current.map((item) => {
                    if (item.id === acceptTarget.id) {
                        return { ...item, status: "accepted", assignmentId: assignment?.id };
                    }
                    return item.status === "pending" ? { ...item, status: "rejected" } : item;
                }),
            );
            setAcceptTarget(null);
            onAccepted?.(assignment);
            onNotify?.(`Accepted ${acceptTarget.freelancerName}'s proposal and created an assignment.`, "success");
        } catch (err) {
            onNotify?.(err.message || "Could not accept proposal.", "error");
        } finally {
            setBusyId(null);
        }
    }

    async function handleReject(proposal) {
        setBusyId(proposal.id);
        try {
            await rejectProposal(proposal.id);
            setProposals((current) =>
                current.map((item) => (item.id === proposal.id ? { ...item, status: "rejected" } : item)),
            );
            onNotify?.("Proposal declined.", "info");
        } catch (err) {
            onNotify?.(err.message || "Could not decline proposal.", "error");
        } finally {
            setBusyId(null);
        }
    }

    return (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900">
                        Received proposals <span className="text-slate-400">({proposals.length})</span>
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Compare bids, timelines, and freelancer ratings to select the best match.
                    </p>
                </div>
                {project?.assignmentId && (
                    <Link
                        to={`/assignments/${project.assignmentId}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                    >
                        <FolderKanban size={15} /> Go to assignment
                    </Link>
                )}
            </div>

            {loading ? (
                <div className="mt-5 space-y-3">
                    <div className="skeleton h-28 w-full" />
                    <div className="skeleton h-28 w-full" />
                </div>
            ) : proposals.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-8 text-center">
                    <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-white text-slate-500 shadow-sm">
                        <Users size={20} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-800">No proposals yet</p>
                    <p className="mt-1 text-xs text-slate-500">
                        Freelancers reviewing your project brief will appear here as soon as they apply.
                    </p>
                </div>
            ) : (
                <div className="mt-5 space-y-4">
                    {proposals.map((proposal) => {
                        const initials = (proposal.freelancerName || "F")
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase();
                        const isAccepted = proposal.status === "accepted";

                        return (
                            <article
                                key={proposal.id}
                                className={`rounded-2xl border p-5 transition ${
                                    isAccepted ? "border-teal-300 bg-teal-50/40" : "border-slate-200 bg-white"
                                }`}
                            >
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                    <div className="flex items-start gap-3.5">
                                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-teal-100 text-sm font-bold text-teal-800">
                                            {initials}
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-bold text-slate-900">{proposal.freelancerName}</h3>
                                                <StatusBadge status={isAccepted ? "assigned" : proposal.status} />
                                            </div>
                                            <p className="text-xs text-slate-500">
                                                {proposal.freelancerHeadline || "Marketplace freelancer"}
                                            </p>
                                            <div className="mt-1.5">
                                                <StarRating
                                                    value={proposal.freelancerRating || 4.8}
                                                    readOnly
                                                    size={14}
                                                    showValue
                                                    label="Freelancer rating"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 sm:text-right">
                                        <p className="text-base font-bold text-slate-900">
                                            {formatCurrencyAmount(proposal.bidAmount, proposal.currency)}
                                        </p>
                                        <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                                            <Clock3 size={12} />{" "}
                                            {proposal.estimatedDays != null ? `${proposal.estimatedDays} days` : "Flexible"}
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
                                    {proposal.coverLetter}
                                </p>

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                    <div>
                                        {proposal.portfolioUrl && (
                                            <a
                                                href={proposal.portfolioUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                                            >
                                                View work sample <ExternalLink size={13} />
                                            </a>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {proposal.status === "pending" && project?.status === "open" && (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={busyId === proposal.id}
                                                    onClick={() => handleReject(proposal)}
                                                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                                >
                                                    <X size={14} /> Decline
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={busyId === proposal.id}
                                                    onClick={() => setAcceptTarget(proposal)}
                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700 disabled:opacity-50"
                                                >
                                                    <Check size={14} /> Accept & hire
                                                </button>
                                            </>
                                        )}

                                        {isAccepted && proposal.assignmentId && (
                                            <Link
                                                to={`/assignments/${proposal.assignmentId}`}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                                            >
                                                <FolderKanban size={14} /> Open assignment tracker
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <ConfirmModal
                open={Boolean(acceptTarget)}
                title={`Hire ${acceptTarget?.freelancerName || "this freelancer"}?`}
                message={`Accepting this ${formatCurrencyAmount(acceptTarget?.bidAmount, acceptTarget?.currency)} proposal will start an active assignment and close other pending proposals on this project.`}
                confirmLabel="Accept & start assignment"
                loading={Boolean(busyId)}
                onConfirm={handleConfirmAccept}
                onCancel={() => setAcceptTarget(null)}
            />
        </section>
    );
}
