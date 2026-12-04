import { useEffect, useMemo, useState } from "react";
import {
    Activity,
    BarChart3,
    BriefcaseBusiness,
    CheckCircle2,
    CircleDollarSign,
    Download,
    Star,
    TrendingUp,
} from "lucide-react";
import StarRating from "../../components/StarRating";
import { formatCurrencyAmount } from "../projects/projects.api";
import { getReportsSummary, getReviews } from "./paymentsReviews.api";

const RANGES = [
    { value: "7d", label: "Last 7 days" },
    { value: "30d", label: "Last 30 days" },
    { value: "90d", label: "Last 90 days" },
];

export default function ReportsAnalyticsPage({ onNotify }) {
    const [range, setRange] = useState("30d");
    const [dataState, setDataState] = useState({
        loadedRange: null,
        report: null,
        reviews: [],
        error: "",
    });

    useEffect(() => {
        let active = true;
        Promise.all([getReportsSummary(range), getReviews({ limit: 10 })])
            .then(([summaryData, reviewList]) => {
                if (!active) return;
                setDataState({
                    loadedRange: range,
                    report: summaryData,
                    reviews: Array.isArray(reviewList) ? reviewList : [],
                    error: "",
                });
            })
            .catch((err) => {
                if (!active) return;
                setDataState({
                    loadedRange: range,
                    report: null,
                    reviews: [],
                    error: err?.message || "Could not load analytics report.",
                });
            });
        return () => {
            active = false;
        };
    }, [range]);

    const loading = dataState.loadedRange !== range;
    const { report, reviews, error } = dataState;

    const maxChartVolume = useMemo(() => {
        const items = report?.monthlyVolume || [];
        return Math.max(1, ...items.map((item) => Number(item.volume || 0)));
    }, [report]);

    function exportReport() {
        if (!report) return;
        const lines = [
            "Metric,Value",
            `Range,${range}`,
            `Gross Volume,${report.grossVolume}`,
            `Platform Net Revenue,${report.netRevenue}`,
            `Active Projects,${report.activeProjects}`,
            `Completed Assignments,${report.completedAssignments}`,
            `Proposal Acceptance Rate,${report.proposalAcceptanceRate}%`,
            `Average Rating,${report.averageRating}`,
            `Average Completion Days,${report.avgCompletionDays ?? "N/A"}`,
        ];
        const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `workwise-report-${range}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        onNotify?.("Analytics report exported.", "success");
    }

    return (
        <main className="animate-fadeInUp mx-auto max-w-7xl space-y-6">
            <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-sm font-semibold text-teal-700">Marketplace intelligence</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Reports & analytics</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Track volume, proposal conversion, category demand, and client satisfaction across the platform.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                        {RANGES.map((item) => (
                            <button
                                key={item.value}
                                type="button"
                                onClick={() => setRange(item.value)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                    range === item.value
                                        ? "bg-teal-600 text-white"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={exportReport}
                        disabled={!report}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        <Download size={15} /> Export report
                    </button>
                </div>
            </header>

            {loading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }, (_, idx) => (
                        <div key={idx} className="skeleton h-32 rounded-2xl" />
                    ))}
                </div>
            ) : error || !report ? (
                <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
                    {error || "Analytics report unavailable."}
                </div>
            ) : (
                <>
                    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                label: "Gross volume",
                                value: formatCurrencyAmount(report.grossVolume),
                                sub: `Net platform revenue: ${formatCurrencyAmount(report.netRevenue)}`,
                                Icon: CircleDollarSign,
                                tint: "bg-teal-50 text-teal-700",
                            },
                            {
                                label: "Active projects",
                                value: report.activeProjects,
                                sub: `${report.completedAssignments} completed assignments`,
                                Icon: BriefcaseBusiness,
                                tint: "bg-indigo-50 text-indigo-700",
                            },
                            {
                                label: "Acceptance rate",
                                value: `${report.proposalAcceptanceRate}%`,
                                sub:
                                    report.avgCompletionDays != null
                                        ? `Avg completion: ${report.avgCompletionDays} days`
                                        : "Proposal acceptance rate",
                                Icon: TrendingUp,
                                tint: "bg-emerald-50 text-emerald-700",
                            },
                            {
                                label: "Platform rating",
                                value: Number(report.averageRating || 0).toFixed(1),
                                sub: `${reviews.length} recent verified review${reviews.length === 1 ? "" : "s"}`,
                                Icon: Star,
                                tint: "bg-amber-50 text-amber-600",
                            },
                        ].map(({ label, value, sub, Icon, tint }) => (
                            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
                                    <span className={`grid h-9 w-9 place-items-center rounded-xl ${tint}`}>
                                        <Icon size={17} />
                                    </span>
                                </div>
                                <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
                                <p className="mt-1 text-xs text-slate-500">{sub}</p>
                            </article>
                        ))}
                    </section>

                    <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                                        <BarChart3 size={19} className="text-teal-700" /> Gross volume vs payouts
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Comparison of funded escrow volume and released freelancer payouts.
                                    </p>
                                </div>
                                <div className="flex items-center gap-4 text-xs text-slate-500">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-teal-600" /> Funded
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" /> Released
                                    </span>
                                </div>
                            </div>

                            {!(report.monthlyVolume || []).length ? (
                                <div className="mt-8 rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
                                    No paid transactions in this range.
                                </div>
                            ) : (
                                <div className="mt-8 grid h-60 items-end gap-4" style={{ gridTemplateColumns: `repeat(${report.monthlyVolume.length}, minmax(0, 1fr))` }}>
                                    {report.monthlyVolume.map((bucket) => {
                                        const volumePct = Math.max(8, Math.round((bucket.volume / maxChartVolume) * 100));
                                        const payoutPct = Math.max(8, Math.round((bucket.payouts / maxChartVolume) * 100));

                                        return (
                                            <div key={bucket.label} className="flex h-full flex-col items-center justify-end gap-2">
                                                <div className="flex h-44 w-full items-end justify-center gap-1.5">
                                                    <div
                                                        title={`Funded: ${formatCurrencyAmount(bucket.volume)}`}
                                                        className="w-4 rounded-t-lg bg-teal-600 transition-all duration-300 sm:w-6"
                                                        style={{ height: `${volumePct}%` }}
                                                    />
                                                    <div
                                                        title={`Released: ${formatCurrencyAmount(bucket.payouts)}`}
                                                        className="w-4 rounded-t-lg bg-indigo-500 transition-all duration-300 sm:w-6"
                                                        style={{ height: `${payoutPct}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs font-medium text-slate-600">{bucket.label}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                                <Activity size={19} className="text-indigo-600" /> Category breakdown
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">Share of marketplace volume by specialization.</p>

                            <div className="mt-6 space-y-4">
                                {!(report.categories || []).length ? (
                                    <p className="text-sm text-slate-500">No skill or service demand recorded in this range.</p>
                                ) : (
                                    report.categories.map((cat) => (
                                        <div key={cat.name}>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="font-semibold text-slate-800">{cat.name}</span>
                                                <span className="text-xs text-slate-500">
                                                    {cat.volume > 0 ? (
                                                        <>
                                                            {cat.projects} projects - <strong className="text-slate-800">{formatCurrencyAmount(cat.volume)}</strong>
                                                        </>
                                                    ) : (
                                                        <>
                                                            {cat.projects} request{cat.projects === 1 ? "" : "s"} - <strong className="text-slate-800">{cat.share}%</strong>
                                                        </>
                                                    )}
                                                </span>
                                            </div>
                                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-teal-600 to-indigo-600"
                                                    style={{ width: `${cat.share}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>
                    </div>

                    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Recent client & freelancer reviews</h2>
                                <p className="mt-1 text-xs text-slate-500">Verified feedback captured after assignment sign-off.</p>
                            </div>
                        </div>

                        {reviews.length === 0 ? (
                            <p className="mt-4 text-sm text-slate-500">No reviews recorded yet.</p>
                        ) : (
                            <div className="mt-5 grid gap-4 md:grid-cols-2">
                                {reviews.map((review) => (
                                    <article key={review.id} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
                                        <div className="flex items-center justify-between gap-2">
                                            <StarRating value={review.rating} readOnly size={15} showValue />
                                            <span className="text-xs text-slate-400">
                                                {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : "-"}
                                            </span>
                                        </div>
                                        <p className="mt-3 text-sm font-semibold text-slate-900">{review.projectTitle}</p>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">{review.comment}</p>
                                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                                            <span>
                                                By <strong className="text-slate-700">{review.reviewerName}</strong> for{" "}
                                                <strong className="text-slate-700">{review.revieweeName}</strong>
                                            </span>
                                            {review.recommend && (
                                                <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
                                                    <CheckCircle2 size={13} /> Recommended
                                                </span>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </main>
    );
}
