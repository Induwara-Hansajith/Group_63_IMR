import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmModal({
    open,
    title = "Are you sure?",
    message = "This action may not be reversible.",
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    destructive = false,
    loading = false,
    onConfirm,
    onCancel,
}) {
    useEffect(() => {
        if (!open) return undefined;

        function handleKeyDown(event) {
            if (event.key === "Escape" && !loading) onCancel?.();
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [open, loading, onCancel]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !loading) onCancel?.();
            }}
        >
            <section
                aria-labelledby="confirm-modal-title"
                aria-describedby="confirm-modal-message"
                aria-modal="true"
                role="dialog"
                className="animate-fadeInUp w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${destructive ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"}`}>
                            <AlertTriangle size={20} />
                        </span>
                        <div>
                            <h2 id="confirm-modal-title" className="text-lg font-bold text-slate-900">{title}</h2>
                            <p id="confirm-modal-message" className="mt-1.5 text-sm leading-6 text-slate-600">{message}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        aria-label="Close dialog"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${destructive ? "bg-rose-600 hover:bg-rose-700" : "bg-teal-600 hover:bg-teal-700"
                            }`}
                    >
                        {loading ? "Please wait…" : confirmLabel}
                    </button>
                </div>
            </section>
        </div>
    );
}