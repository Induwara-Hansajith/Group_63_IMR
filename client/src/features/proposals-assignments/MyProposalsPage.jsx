// FILE: client/src/features/proposals-assignments/MyProposalsPage.jsx
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Clock3, FileText, FolderKanban, Search, Undo2 } from "lucide-react";
import { Link } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { formatCurrencyAmount } from "../projects/projects.api";
import { getMyProposals, withdrawProposal } from "./proposalAssignments.api";

const TABS = [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "accepted", label: "Accepted" },
    { value: "rejected", label: "Declined" },
    { value: "withdrawn", label: "Withdrawn" },
];

export default function MyProposalsPage({ onNotify }) {
    const { user } = useAuth();
    const targetUserKey = String(user?.userId || "demo-freelancer");
    const [loadState, setLoadState] = useState({
        loadedKey: null,
        proposals: [],
    });
    const [statusTab, setStatusTab] = useState("all");
    const [query, setQuery] = useState("");
    const [withdrawTarget, setWithdrawTarget] = useState(null);
    const [withdrawing, setWithdrawing] = useState(false);

    const loading = loadState.loadedKey !== targetUserKey;
    const proposals = loadState.proposals;

    function setProposals(updater) {
        setLoadState((prev) => ({
            ...prev,
            proposals: typeof updater === "function" ? updater(prev.proposals) : updater,
        }));
    }

    useEffect(() => {
        let active = true;
        getMyProposals(targetUserKey)
            .then((data) => {
                if (active) {
                    setLoadState({
                        loadedKey: targetUserKey,
                        proposals: Array.isArray(data) ? data : [],
                    });
                }
            })
            .catch(() => {
                if (active) setLoadState({ loadedKey: targetUserKey, proposals: [] });
            });
        return () => {
            active = false;
        };
    }, [targetUserKey]);

    const stats = useMemo(() => {
        const total = proposals.length;
        const pending = proposals.filter((p) => p.status === "pending").length;
        const accepted = proposals.filter((p) => p.status === "accepted").length;
        const avgBid = total
            ? Math.round(proposals.reduce((sum, item) => sum + Number(item.bidAmount || 0), 0) / total)
            : 0;
        return { total, pending, accepted, avgBid };
    }, [proposals]);

    const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return proposals.filter((item) => {
            if (statusTab !== "all" && item.status?.toLowerCase() !== statusTab) return false;
            if (!needle) return true;
            return `${item.projectTitle} ${item.clientName} ${item.coverLetter}`.toLowerCase().includes(needle);
        });
    }, [proposals, statusTab, query]);

    async function handleWithdraw() {
        if (!withdrawTarget) return;
        setWithdrawing(true);
        try {
            await withdrawProposal(withdrawTarget.id);
            setProposals((current) =>
                current.map((item) => (item.id === withdrawTarget.id ? { ...item, status: "withdrawn" } : item)),
            );
            setWithdrawTarget(null);
            onNotify?.("Proposal withdrawn.", "info");
        } catch (err) {
            onNotify?.(err.message || "Could not withdraw proposal.", "error");
        } finally {
            setWithdrawing(false);
        }
    }

    return (
        <main className="animate-fadeInUp mx-auto max-w-6xl space-y-6">
            <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-sm font-semibold text-teal-700">Freelancer pipeline</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">My proposals</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Track submitted pitches, review responses, and jump straight into accepted contracts.
                    </p>
                </div>
                <Link
                    to="/projects"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                    Browse open projects <ArrowRight size={16} />
                </Link>
            </header>

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    ["Total submitted", stats.total, "All proposals"],
                    ["Awaiting decision", stats.pending, "Under client review"],
                    ["Accepted", stats.accepted, "Converted to assignments"],
                    ["Average bid", `$${stats.avgBid.toLocaleString()}`, "Across submitted pitches"],
                ].map(([label, value, sub]) => (
                    <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
                        <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
                        <p className="mt-1 text-xs text-slate-500">{sub}</p>
                    </div>
                ))}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        {TABS.map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() => setStatusTab(tab.value)}
                                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                                    statusTab === tab.value
                                        ? "bg-teal-700 text-white"
                                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <label className="relative block w-full sm:max-w-xs">
                        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search proposals…"
                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:bg-white"
                        />
                    </label>
                </div>
            </section>

            <section className="space-y-4">
                {loading ? (
                    Array.from({ length: 2 }, (_, idx) => (
                        <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6">
                            <div className="skeleton h-6 w-1/2" />
                            <div className="skeleton mt-3 h-4 w-full" />
                        </div>
                    ))
                ) : filtered.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
                        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                            <FileText size={22} />
                        </div>
                        <h2 className="mt-4 text-lg font-bold text-slate-900">No proposals found</h2>
                        <p className="mt-2 text-sm text-slate-500">
                            Explore open projects and submit a tailored pitch to win your next engagement.
                        </p>
                        <Link
                            to="/projects"
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                        >
                            Find projects
                        </Link>
                    </div>
                ) : (
                    filtered.map((proposal) => (
                        <article
                            key={proposal.id}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-200 sm:p-6"
                        >
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <StatusBadge status={proposal.status === "accepted" ? "assigned" : proposal.status} />
                                        <span className="text-xs text-slate-400">
                                            Submitted {proposal.createdAt ? new Date(proposal.createdAt).toLocaleDateString() : "-"}
                                        </span>
                                    </div>
                                    <Link
                                        to={`/projects/${proposal.projectId}`}
                                        className="mt-2.5 block text-lg font-bold text-slate-900 transition hover:text-teal-700"
                                    >
                                        {proposal.projectTitle}
                                    </Link>
                                    <p className="mt-1 text-xs font-medium text-slate-500">
                                        Client: {proposal.clientName || "Verified client"}
                                    </p>
                                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                                        {proposal.coverLetter}
                                    </p>
                                </div>

                                <div className="shrink-0 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 sm:min-w-[180px] sm:text-right">
                                    <p className="text-xs font-medium text-slate-400">Proposed bid</p>
                                    <p className="mt-1 text-lg font-bold text-slate-900">
                                        {formatCurrencyAmount(proposal.bidAmount, proposal.currency)}
                                    </p>
                                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                                        <Clock3 size={13} />{" "}
                                        {proposal.estimatedDays != null
                                            ? `${proposal.estimatedDays} days delivery`
                                            : "Flexible timeline"}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                                <Link
                                    to={`/projects/${proposal.projectId}`}
                                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                    View project
                                </Link>
                                {proposal.status === "accepted" && proposal.assignmentId && (
                                    <Link
                                        to={`/assignments/${proposal.assignmentId}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                                    >
                                        <FolderKanban size={14} /> Open assignment
                                    </Link>
                                )}
                                {proposal.status === "pending" && (
                                    <button
                                        type="button"
                                        onClick={() => setWithdrawTarget(proposal)}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                                    >
                                        <Undo2 size={14} /> Withdraw
                                    </button>
                                )}
                            </div>
                        </article>
                    ))
                )}
            </section>

            <ConfirmModal
                open={Boolean(withdrawTarget)}
                title="Withdraw this proposal?"
                message={`You are about to withdraw your bid on "${withdrawTarget?.projectTitle || "this project"}". The client will no longer be able to accept it.`}
                confirmLabel="Withdraw proposal"
                destructive
                loading={withdrawing}
                onConfirm={handleWithdraw}
                onCancel={() => setWithdrawTarget(null)}
            />
        </main>
    );
}
