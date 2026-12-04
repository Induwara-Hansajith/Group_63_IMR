const statusStyles = {
    open: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    pending: "bg-amber-50 text-amber-700 ring-amber-600/15",
    assigned: "bg-indigo-50 text-indigo-700 ring-indigo-600/15",
    in_progress: "bg-blue-50 text-blue-700 ring-blue-600/15",
    submitted: "bg-violet-50 text-violet-700 ring-violet-600/15",
    completed: "bg-teal-50 text-teal-700 ring-teal-600/15",
    rejected: "bg-rose-50 text-rose-700 ring-rose-600/15",
    withdrawn: "bg-slate-100 text-slate-600 ring-slate-500/15",
    cancelled: "bg-slate-100 text-slate-600 ring-slate-500/15",
};

function formatStatus(status = "pending") {
    return String(status)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function StatusBadge({ status = "pending", className = "" }) {
    const normalizedStatus = String(status).toLowerCase();
    const styles = statusStyles[normalizedStatus] ?? "bg-slate-100 text-slate-600 ring-slate-500/15";

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles} ${className}`}
        >
            <span className="relative flex h-1.5 w-1.5">
                {normalizedStatus === "in_progress" && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-40" />
                )}
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
            </span>
            {formatStatus(status)}
        </span>
    );
}