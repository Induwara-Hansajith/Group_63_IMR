import { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const variants = {
    success: {
        Icon: CheckCircle2,
        iconClass: "text-emerald-600",
    },
    error: {
        Icon: AlertCircle,
        iconClass: "text-rose-600",
    },
    info: {
        Icon: Info,
        iconClass: "text-indigo-600",
    },
};

export default function ToastNotification({
    message,
    type = "info",
    duration = 3600,
    onClose,
}) {
    useEffect(() => {
        if (!message || !duration) return undefined;
        const timer = window.setTimeout(() => onClose?.(), duration);
        return () => window.clearTimeout(timer);
    }, [message, duration, onClose]);

    if (!message) return null;

    const { Icon, iconClass } = variants[type] ?? variants.info;

    return (
        <div
            role={type === "error" ? "alert" : "status"}
            aria-live={type === "error" ? "assertive" : "polite"}
            className="animate-toast-in fixed bottom-5 right-5 z-[120] flex w-[min(92vw,380px)] items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
        >
            <Icon size={20} className={`mt-0.5 shrink-0 ${iconClass}`} />
            <p className="flex-1 text-sm font-medium leading-5 text-slate-700">{message}</p>
            <button
                type="button"
                aria-label="Dismiss notification"
                onClick={onClose}
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
                <X size={16} />
            </button>
        </div>
    );
}