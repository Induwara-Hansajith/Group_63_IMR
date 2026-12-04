import { useEffect, useMemo, useState } from "react";
import {
    ArrowUpRight,
    CheckCircle2,
    CircleDollarSign,
    Download,
    Plus,
    Search,
    ShieldCheck,
    X,
} from "lucide-react";
import { Link } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { formatCurrencyAmount } from "../projects/projects.api";
import { getMyAssignments } from "../proposals-assignments/proposalAssignments.api";
import {
    cancelPayment,
    createPayment,
    getPayments,
    refundPayment,
    releasePayment,
} from "./paymentsReviews.api";

const STATUS_TABS = [
    { value: "all", label: "All transactions" },
    { value: "pending", label: "In escrow" },
    { value: "paid", label: "Released" },
    { value: "refunded", label: "Refunded / Failed" },
];

const isReleasedStatus = (status) => ["paid", "completed"].includes(String(status || "").toLowerCase());
const isClosedStatus = (status) => ["refunded", "failed", "cancelled"].includes(String(status || "").toLowerCase());

function normalizeAssignmentOption(raw) {
    const id = raw?.id ?? raw?.AssignmentID ?? "";
    const projectId = raw?.projectId ?? raw?.ProjectID ?? "";
    return {
        id: /^\d+$/.test(String(id)) ? Number(id) : id,
        projectId: /^\d+$/.test(String(projectId)) ? Number(projectId) : projectId,
        projectTitle: raw?.projectTitle ?? raw?.ProjectTitle ?? `Assignment #${id}`,
        freelancerName: raw?.freelancerName ?? raw?.FreelancerName ?? "Assigned freelancer",
        agreedAmount: Number(raw?.agreedAmount ?? raw?.AgreedAmount ?? 500),
        currency: raw?.currency ?? raw?.CurrencyCode ?? "USD",
        status: String(raw?.status ?? raw?.AssignmentStatus ?? "in_progress").toLowerCase(),
    };
}

export default function PaymentsPage({ onNotify }) {
    const { user } = useAuth();
    const [payments, setPayments] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("all");
    const [query, setQuery] = useState("");

    const [releaseTarget, setReleaseTarget] = useState(null);
    const [cancelTarget, setCancelTarget] = useState(null);
    const [refundTarget, setRefundTarget] = useState(null);
    const [actionBusy, setActionBusy] = useState(false);

    const [fundModalOpen, setFundModalOpen] = useState(false);
    const [fundBusy, setFundBusy] = useState(false);
    const [selectedAssignmentId, setSelectedAssignmentId] = useState("");
    const [fundAmount, setFundAmount] = useState("500");
    const [fundCurrency, setFundCurrency] = useState("USD");

    const isClientOrAdmin = user?.role === "client" || user?.role === "admin";
    const isAdmin = user?.role === "admin";

    useEffect(() => {
        let active = true;
        getPayments()
            .then((data) => {
                if (active) setPayments(Array.isArray(data) ? data : []);
            })
            .catch(() => {
                if (active) setPayments([]);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!isClientOrAdmin) return undefined;
        let active = true;
        getMyAssignments()
            .then((data) => {
                if (!active) return;
                const list = (Array.isArray(data) ? data : [])
                    .map(normalizeAssignmentOption)
                    .filter((item) => item.id && item.projectId && item.status !== "cancelled");
                setAssignments(list);
                if (list.length > 0) {
                    setSelectedAssignmentId(String(list[0].id));
                    setFundAmount(String(list[0].agreedAmount || 500));
                    setFundCurrency(list[0].currency || "USD");
                }
            })
            .catch(() => {
                if (active) setAssignments([]);
            });
        return () => {
            active = false;
        };
    }, [isClientOrAdmin]);

    const totals = useMemo(() => {
        const released = payments
            .filter((item) => isReleasedStatus(item.status))
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const escrow = payments
            .filter((item) => String(item.status || "").toLowerCase() === "pending")
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const fees = payments
            .filter((item) => isReleasedStatus(item.status))
            .reduce((sum, item) => sum + Number(item.platformFee || 0), 0);
        const net = Math.max(0, released - fees);
        return { released, escrow, fees, net };
    }, [payments]);

    const filteredPayments = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return payments.filter((item) => {
            const st = String(item.status || "").toLowerCase();
            if (statusFilter === "pending" && st !== "pending") return false;
            if (statusFilter === "paid" && !isReleasedStatus(st)) return false;
            if (statusFilter === "refunded" && !isClosedStatus(st)) return false;
            if (!needle) return true;
            return `${item.id} ${item.projectTitle} ${item.milestoneTitle} ${item.transactionRef || ""} ${item.clientName} ${item.freelancerName}`
                .toLowerCase()
                .includes(needle);
        });
    }, [payments, statusFilter, query]);

    async function handleRelease() {
        if (!releaseTarget) return;
        setActionBusy(true);
        try {
            const updated = await releasePayment(releaseTarget.id);
            setPayments((current) =>
                current.map((item) =>
                    String(item.id) === String(releaseTarget.id)
                        ? {
                              ...item,
                              ...updated,
                              status: updated?.status || "paid",
                              releasedAt: updated?.releasedAt || new Date().toISOString(),
                          }
                        : item,
                ),
            );
            setReleaseTarget(null);
            onNotify?.("Escrow payment released to freelancer.", "success");
        } catch (err) {
            onNotify?.(err.message || "Could not release payment.", "error");
        } finally {
            setActionBusy(false);
        }
    }

    async function handleCancelPending() {
        if (!cancelTarget) return;
        setActionBusy(true);
        try {
            const updated = await cancelPayment(cancelTarget.id);
            setPayments((current) =>
                current.map((item) =>
                    String(item.id) === String(cancelTarget.id)
                        ? { ...item, ...updated, status: updated?.status || "failed" }
                        : item,
                ),
            );
            setCancelTarget(null);
            onNotify?.("Pending escrow payment cancelled.", "info");
        } catch (err) {
            onNotify?.(err.message || "Could not cancel payment.", "error");
        } finally {
            setActionBusy(false);
        }
    }

    async function handleRefund() {
        if (!refundTarget) return;
        setActionBusy(true);
        try {
            const updated = await refundPayment(refundTarget.id);
            setPayments((current) =>
                current.map((item) =>
                    String(item.id) === String(refundTarget.id)
                        ? { ...item, ...updated, status: updated?.status || "refunded" }
                        : item,
                ),
            );
            setRefundTarget(null);
            onNotify?.("Payment refunded.", "info");
        } catch (err) {
            onNotify?.(err.message || "Could not refund payment.", "error");
        } finally {
            setActionBusy(false);
        }
    }

    function handleAssignmentChange(nextId) {
        setSelectedAssignmentId(nextId);
        const match = assignments.find((item) => String(item.id) === String(nextId));
        if (match) {
            setFundAmount(String(match.agreedAmount || 500));
            setFundCurrency(match.currency || "USD");
        }
    }

    async function handleCreateEscrow(event) {
        event.preventDefault();
        const assignment = assignments.find((item) => String(item.id) === String(selectedAssignmentId));
        if (!assignment) {
            onNotify?.("Select an active assignment before funding escrow.", "error");
            return;
        }

        const form = new FormData(event.currentTarget);
        const amount = Number(form.get("amount"));
        if (Number.isNaN(amount) || amount <= 0) {
            onNotify?.("Enter a valid payment amount.", "error");
            return;
        }

        const transactionRef = (form.get("transactionRef") || "").toString().trim();
        const paymentMethod = form.get("paymentMethod").toString();

        setFundBusy(true);
        try {
            const created = await createPayment({
                projectId: assignment.projectId,
                assignmentId: assignment.id,
                projectTitle: assignment.projectTitle,
                freelancerName: assignment.freelancerName,
                clientName: user?.displayName || "Client",
                amount,
                currency: form.get("currency").toString(),
                paymentMethod,
                ...(transactionRef ? { transactionRef } : {}),
            });
            setPayments((current) => [created, ...current]);
            setFundModalOpen(false);
            onNotify?.("Escrow milestone funded successfully.", "success");
        } catch (err) {
            onNotify?.(err.message || "Could not fund payment.", "error");
        } finally {
            setFundBusy(false);
        }
    }

    function exportCsv() {
        const headers = ["ID", "Project", "Milestone", "Client", "Freelancer", "Amount", "Currency", "Status", "Date"];
        const rows = filteredPayments.map((item) => [
            item.id,
            `"${(item.projectTitle || "").replaceAll('"', '""')}"`,
            `"${(item.milestoneTitle || "").replaceAll('"', '""')}"`,
            `"${item.clientName || ""}"`,
            `"${item.freelancerName || ""}"`,
            item.amount,
            item.currency || "USD",
            item.status,
            item.createdAt || "",
        ]);
        const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "workwise-payments.csv";
        link.click();
        URL.revokeObjectURL(url);
        onNotify?.("Payments CSV downloaded.", "success");
    }

    return (
        <main className="animate-fadeInUp mx-auto max-w-7xl space-y-6">
            <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-sm font-semibold text-teal-700">Escrow & payouts</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Payments</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage milestone escrow deposits, release approved payouts, and export financial statements.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                    <button
                        type="button"
                        onClick={exportCsv}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        <Download size={16} /> Export CSV
                    </button>
                    {isClientOrAdmin && (
                        <button
                            type="button"
                            onClick={() => setFundModalOpen(true)}
                            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
                        >
                            <Plus size={16} /> Fund milestone
                        </button>
                    )}
                </div>
            </header>

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    {
                        label: isClientOrAdmin ? "Total released" : "Gross earnings",
                        value: formatCurrencyAmount(totals.released),
                        sub: "Completed milestone payouts",
                        accent: "bg-teal-50 text-teal-700",
                    },
                    {
                        label: "Held in escrow",
                        value: formatCurrencyAmount(totals.escrow),
                        sub: "Awaiting milestone approval",
                        accent: "bg-amber-50 text-amber-700",
                    },
                    {
                        label: isClientOrAdmin ? "Marketplace fees" : "Net payout",
                        value: formatCurrencyAmount(isClientOrAdmin ? totals.fees : totals.net),
                        sub: isClientOrAdmin ? "5% platform protection" : "After 5% platform fee",
                        accent: "bg-indigo-50 text-indigo-700",
                    },
                    {
                        label: "Protection status",
                        value: "Verified",
                        sub: "Escrow-backed contracts",
                        accent: "bg-emerald-50 text-emerald-700",
                    },
                ].map((card) => (
                    <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{card.label}</p>
                            <span className={`grid h-8 w-8 place-items-center rounded-xl ${card.accent}`}>
                                {card.label === "Protection status" ? <ShieldCheck size={16} /> : <CircleDollarSign size={16} />}
                            </span>
                        </div>
                        <p className="mt-3 text-2xl font-bold text-slate-900">{card.value}</p>
                        <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
                    </div>
                ))}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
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

                    <label className="relative block w-full lg:max-w-xs">
                        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search project, partner, or ID…"
                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:bg-white"
                        />
                    </label>
                </div>

                <div className="mt-5 overflow-x-auto">
                    {loading ? (
                        <div className="space-y-3 py-2">
                            <div className="skeleton h-14 w-full" />
                            <div className="skeleton h-14 w-full" />
                            <div className="skeleton h-14 w-full" />
                        </div>
                    ) : filteredPayments.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
                            No payment transactions match your filters.
                        </div>
                    ) : (
                        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    <th className="py-3 pr-4">Project & milestone</th>
                                    <th className="px-4 py-3">Counterparty</th>
                                    <th className="px-4 py-3">Method</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3">Amount</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="py-3 pl-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredPayments.map((payment) => (
                                    <tr key={payment.id} className="transition hover:bg-slate-50/80">
                                        <td className="py-4 pr-4">
                                            <p className="font-semibold text-slate-900">{payment.projectTitle}</p>
                                            <p className="mt-0.5 text-xs text-slate-500">{payment.milestoneTitle}</p>
                                        </td>
                                        <td className="px-4 py-4 text-slate-600">
                                            {isClientOrAdmin ? payment.freelancerName : payment.clientName}
                                        </td>
                                        <td className="px-4 py-4 text-xs text-slate-500">{payment.method}</td>
                                        <td className="px-4 py-4 text-xs text-slate-500">
                                            {payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : "-"}
                                        </td>
                                        <td className="px-4 py-4 font-bold text-slate-900">
                                            {formatCurrencyAmount(payment.amount, payment.currency)}
                                        </td>
                                        <td className="px-4 py-4">
                                            <StatusBadge status={payment.status} />
                                        </td>
                                        <td className="py-4 pl-4 text-right">
                                            <div className="inline-flex items-center justify-end gap-2">
                                                {payment.assignmentId && (
                                                    <Link
                                                        to={`/assignments/${payment.assignmentId}`}
                                                        aria-label="Open assignment"
                                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white"
                                                    >
                                                        Tracker <ArrowUpRight size={13} />
                                                    </Link>
                                                )}
                                                {isClientOrAdmin && payment.status === "pending" && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => setReleaseTarget(payment)}
                                                            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                                                        >
                                                            <CheckCircle2 size={13} /> Release
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setCancelTarget(payment)}
                                                            className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </>
                                                )}
                                                {isAdmin && isReleasedStatus(payment.status) && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setRefundTarget(payment)}
                                                        className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                                    >
                                                        Refund
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </section>

            <ConfirmModal
                open={Boolean(releaseTarget)}
                title="Release escrow funds?"
                message={`You are releasing ${formatCurrencyAmount(releaseTarget?.amount, releaseTarget?.currency)} to ${releaseTarget?.freelancerName || "the freelancer"} for "${releaseTarget?.milestoneTitle}".`}
                confirmLabel="Release payment"
                loading={actionBusy}
                onConfirm={handleRelease}
                onCancel={() => setReleaseTarget(null)}
            />

            <ConfirmModal
                open={Boolean(cancelTarget)}
                title="Cancel pending escrow payment?"
                message={`This will cancel payment #${cancelTarget?.id} for ${formatCurrencyAmount(cancelTarget?.amount, cancelTarget?.currency)}.`}
                confirmLabel="Cancel payment"
                destructive
                loading={actionBusy}
                onConfirm={handleCancelPending}
                onCancel={() => setCancelTarget(null)}
            />

            <ConfirmModal
                open={Boolean(refundTarget)}
                title="Refund released payment?"
                message={`This will refund ${formatCurrencyAmount(refundTarget?.amount, refundTarget?.currency)} for payment #${refundTarget?.id}.`}
                confirmLabel="Confirm refund"
                destructive
                loading={actionBusy}
                onConfirm={handleRefund}
                onCancel={() => setRefundTarget(null)}
            />

            {fundModalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => event.target === event.currentTarget && setFundModalOpen(false)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="fund-escrow-title"
                        className="animate-fadeInUp w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 id="fund-escrow-title" className="text-lg font-bold text-slate-900">
                                    Fund milestone escrow
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Funds remain protected in escrow until you approve deliverables.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setFundModalOpen(false)}
                                aria-label="Close modal"
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateEscrow} className="mt-5 space-y-4">
                            {assignments.length === 0 ? (
                                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
                                    No active assignments found. Accept a proposal on one of your projects before funding a milestone.
                                </div>
                            ) : (
                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-medium text-slate-700">Project assignment</span>
                                    <select
                                        name="assignmentId"
                                        required
                                        value={selectedAssignmentId}
                                        onChange={(event) => handleAssignmentChange(event.target.value)}
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
                                    >
                                        {assignments.map((item) => (
                                            <option key={item.id} value={String(item.id)}>
                                                {item.projectTitle} - {item.freelancerName} ({formatCurrencyAmount(item.agreedAmount, item.currency)})
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}
                            <label className="block">
                                <span className="mb-1.5 block text-sm font-medium text-slate-700">Transaction reference (optional)</span>
                                <input
                                    name="transactionRef"
                                    maxLength={200}
                                    placeholder="e.g., TXN-MILESTONE-1"
                                    className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500"
                                />
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                                <label className="col-span-2 block">
                                    <span className="mb-1.5 block text-sm font-medium text-slate-700">Amount</span>
                                    <input
                                        name="amount"
                                        type="number"
                                        min="1"
                                        step="0.01"
                                        required
                                        value={fundAmount}
                                        onChange={(event) => setFundAmount(event.target.value)}
                                        className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500"
                                    />
                                </label>
                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-medium text-slate-700">Currency</span>
                                    <select
                                        name="currency"
                                        value={fundCurrency}
                                        onChange={(event) => setFundCurrency(event.target.value)}
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
                                    >
                                        <option value="USD">USD</option>
                                        <option value="LKR">LKR</option>
                                        <option value="EUR">EUR</option>
                                    </select>
                                </label>
                            </div>
                            <label className="block">
                                <span className="mb-1.5 block text-sm font-medium text-slate-700">Payment method</span>
                                <select
                                    name="paymentMethod"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
                                >
                                    <option value="card">Credit / Debit Card</option>
                                    <option value="bank_transfer">Bank Transfer</option>
                                    <option value="paypal">PayPal</option>
                                </select>
                            </label>
                            <button
                                type="submit"
                                disabled={fundBusy || assignments.length === 0}
                                className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                            >
                                {fundBusy ? "Funding..." : "Deposit to escrow"}
                            </button>
                        </form>
                    </section>
                </div>
            )}
        </main>
    );
}
