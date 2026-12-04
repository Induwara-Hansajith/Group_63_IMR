// FILE: client/src/features/proposals-assignments/SubmitProposalForm.jsx
import { useState } from "react";
import { CheckCircle2, Clock3, Send, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { submitProposal } from "./proposalAssignments.api";

export default function SubmitProposalForm({ project, onSubmitted, onNotify }) {
    const { user } = useAuth();
    const [bidAmount, setBidAmount] = useState(() => String(project?.budgetMax || project?.budgetMin || 1500));
    const [estimatedDays, setEstimatedDays] = useState("14");
    const [coverLetter, setCoverLetter] = useState("");
    const [portfolioUrl, setPortfolioUrl] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [submittedProposal, setSubmittedProposal] = useState(null);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const amount = Number(bidAmount);
        const days = Number(estimatedDays);
        if (Number.isNaN(amount) || amount <= 0) {
            setError("Please enter a valid proposed amount.");
            return;
        }
        if (Number.isNaN(days) || days < 1) {
            setError("Estimated delivery must be at least 1 day.");
            return;
        }
        if (coverLetter.trim().length < 30) {
            setError("Write at least 30 characters explaining your approach and relevant experience.");
            return;
        }

        setBusy(true);
        try {
            const created = await submitProposal(project.id, {
                projectTitle: project.title,
                clientName: project.clientCompany || project.clientName || "Client",
                freelancerId: user?.userId || "demo-freelancer",
                freelancerName: user?.displayName || "Alex Morgan",
                freelancerHeadline: "Independent marketplace specialist",
                freelancerRating: 4.9,
                bidAmount: amount,
                currency: project.currency || "USD",
                estimatedDays: days,
                coverLetter: coverLetter.trim(),
                portfolioUrl: portfolioUrl.trim() || undefined,
            });
            setSubmittedProposal(created);
            onSubmitted?.(created);
            onNotify?.("Your proposal has been submitted!", "success");
        } catch (err) {
            const msg = err.message || "Could not submit proposal.";
            setError(msg);
            onNotify?.(msg, "error");
        } finally {
            setBusy(false);
        }
    }

    if (submittedProposal) {
        return (
            <section className="rounded-3xl border border-teal-200 bg-teal-50/70 p-6 shadow-sm sm:p-7">
                <div className="flex items-start gap-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-teal-600 text-white">
                        <CheckCircle2 size={22} />
                    </span>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Proposal submitted</h2>
                        <p className="mt-1 text-sm text-slate-600">
                            Your pitch for <strong>{project.title}</strong> has been sent to the client at{" "}
                            <strong>
                                {project.currency === "LKR" ? "LKR " : project.currency === "EUR" ? "€" : "$"}
                                {Number(submittedProposal.bidAmount).toLocaleString()}
                            </strong>{" "}
                            with a {submittedProposal.estimatedDays}-day timeline.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-3">
                            <Link
                                to="/proposals"
                                className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                            >
                                Track in My proposals
                            </Link>
                            <Link
                                to="/projects"
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Browse more projects
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                        <Sparkles size={13} /> Apply for this project
                    </span>
                    <h2 className="mt-3 text-xl font-bold tracking-tight text-slate-900">Submit a proposal</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Outline your approach, realistic timeline, and proposed fee.
                    </p>
                </div>
            </div>

            {error && (
                <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {error}
                </p>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-slate-700">
                            Your bid ({project?.currency || "USD"}
                            {project?.budgetType === "hourly" ? " / hr" : " total"})
                        </span>
                        <input
                            type="number"
                            min="1"
                            required
                            value={bidAmount}
                            onChange={(event) => setBidAmount(event.target.value)}
                            className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                        />
                    </label>

                    <label className="block">
                        <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                            <Clock3 size={14} className="text-slate-400" /> Estimated delivery (days)
                        </span>
                        <input
                            type="number"
                            min="1"
                            max="365"
                            required
                            value={estimatedDays}
                            onChange={(event) => setEstimatedDays(event.target.value)}
                            className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                        />
                    </label>
                </div>

                <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700">Cover letter</span>
                    <textarea
                        rows={5}
                        required
                        minLength={30}
                        value={coverLetter}
                        onChange={(event) => setCoverLetter(event.target.value)}
                        placeholder="Share how you'd approach the project, relevant past work, and any clarifying questions..."
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                    />
                    <span className="mt-1 block text-right text-xs text-slate-400">
                        {coverLetter.trim().length} characters (min 30)
                    </span>
                </label>

                <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700">
                        Relevant portfolio or case study link <span className="font-normal text-slate-400">(optional)</span>
                    </span>
                    <input
                        type="url"
                        value={portfolioUrl}
                        onChange={(event) => setPortfolioUrl(event.target.value)}
                        placeholder="https://example.com/case-study"
                        className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                    />
                </label>

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Send size={16} />
                        {busy ? "Submitting…" : "Submit proposal"}
                    </button>
                </div>
            </form>
        </section>
    );
}
