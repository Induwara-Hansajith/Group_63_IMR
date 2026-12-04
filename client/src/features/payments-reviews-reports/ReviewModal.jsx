import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import StarRating from "../../components/StarRating";
import { useAuth } from "../../context/AuthContext";
import { submitReview } from "./paymentsReviews.api";

export default function ReviewModal({ open, assignment, onClose, onSubmitted, onNotify }) {
    const { user } = useAuth();
    const [rating, setRating] = useState(5);
    const [communication, setCommunication] = useState(5);
    const [quality, setQuality] = useState(5);
    const [timeliness, setTimeliness] = useState(5);
    const [comment, setComment] = useState("");
    const [recommend, setRecommend] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const resolvedAssignmentId = assignment?.id ?? assignment?.AssignmentID;
    const resolvedProjectId = assignment?.projectId ?? assignment?.ProjectID;
    const resolvedProjectTitle = assignment?.projectTitle ?? assignment?.ProjectTitle ?? "";
    const resolvedFreelancerId = assignment?.freelancerId ?? assignment?.FreelancerID;
    const resolvedClientId = assignment?.clientId ?? assignment?.ClientID;
    const resolvedFreelancerName = assignment?.freelancerName ?? assignment?.FreelancerName;
    const resolvedClientName =
        assignment?.clientName ?? assignment?.ClientContactName ?? assignment?.ClientOrganization;

    function handleClose() {
        setError("");
        onClose?.();
    }

    useEffect(() => {
        if (!open) return undefined;
        function handleKeyDown(event) {
            if (event.key === "Escape" && !busy) {
                setError("");
                onClose?.();
            }
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [open, busy, onClose]);

    if (!open) return null;

    const targetName =
        user?.role === "client"
            ? resolvedFreelancerName || "the freelancer"
            : resolvedClientName || "the client";

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!resolvedProjectId) {
            setError("Missing project reference for this review.");
            return;
        }
        if (!rating || rating < 1) {
            setError("Please select an overall star rating.");
            return;
        }
        if (comment.trim().length < 15) {
            setError("Please share at least 15 characters of feedback.");
            return;
        }

        setBusy(true);
        try {
            const created = await submitReview({
                assignmentId: resolvedAssignmentId,
                projectId: resolvedProjectId,
                projectTitle: resolvedProjectTitle,
                reviewerId: user?.userId || "demo-user",
                reviewerName: user?.displayName || "Marketplace Member",
                revieweeId: user?.role === "client" ? resolvedFreelancerId : resolvedClientId,
                revieweeName: targetName,
                rating,
                communication,
                quality,
                timeliness,
                comment: comment.trim(),
                recommend,
            });
            onNotify?.("Thank you! Your review has been published.", "success");
            setComment("");
            onSubmitted?.(created);
        } catch (err) {
            const msg = err.message || "Could not submit review.";
            setError(msg);
            onNotify?.(msg, "error");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !busy) handleClose();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="review-modal-title"
                className="animate-fadeInUp max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            <Sparkles size={13} /> Post-project review
                        </span>
                        <h2 id="review-modal-title" className="mt-2.5 text-xl font-bold text-slate-900">
                            Rate your experience with {targetName}
                        </h2>
                        {resolvedProjectTitle && (
                            <p className="mt-1 text-xs text-slate-500">{resolvedProjectTitle}</p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={busy}
                        aria-label="Close review dialog"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={18} />
                    </button>
                </div>

                {error && (
                    <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-5">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-center">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Overall rating</p>
                        <div className="mt-2 flex justify-center">
                            <StarRating value={rating} onChange={setRating} size={28} label="Overall rating" />
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        {[
                            ["Communication", communication, setCommunication],
                            ["Quality", quality, setQuality],
                            ["Timeliness", timeliness, setTimeliness],
                        ].map(([label, val, setter]) => (
                            <div key={label} className="rounded-xl border border-slate-200 p-3">
                                <p className="mb-1.5 text-xs font-medium text-slate-600">{label}</p>
                                <StarRating value={val} onChange={setter} size={16} label={label} />
                            </div>
                        ))}
                    </div>

                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-slate-700">Public feedback</span>
                        <textarea
                            rows={4}
                            required
                            minLength={15}
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            placeholder={`Share what went well working with ${targetName}...`}
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                        />
                    </label>

                    <label className="flex items-center gap-2.5 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={recommend}
                            onChange={(event) => setRecommend(event.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                        />
                        <span>I would recommend working with {targetName} again</span>
                    </label>

                    <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={busy}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={busy}
                            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                        >
                            {busy ? "Submitting…" : "Publish review"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
