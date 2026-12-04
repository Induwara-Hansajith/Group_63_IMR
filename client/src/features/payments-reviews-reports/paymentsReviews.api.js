const API_BASE = "http://localhost:3000/api";

function getToken() {
    try {
        return localStorage.getItem("marketplace_token");
    } catch {
        return null;
    }
}

async function request(path, options = {}, fallback) {
    const token = getToken();
    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    }).catch(() => null);

    if (!response) {
        if (fallback !== undefined) return typeof fallback === "function" ? fallback() : fallback;
        throw new Error("The server is unavailable. Please try again.");
    }

    const raw = await response.text();
    let data;
    try {
        data = raw ? JSON.parse(raw) : {};
    } catch {
        data = { message: raw };
    }

    if (!response.ok) {
        const error = new Error(data.message || data.error || `Request failed (${response.status}).`);
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
}

let mockPayments = [
    {
        id: "pay-101",
        assignmentId: "assign-1",
        projectTitle: "Webflow marketing site refresh & CMS migration",
        milestoneTitle: "Milestone 1 & 2 — Audit & Responsive Templates",
        clientName: "Jordan Lee",
        freelancerName: "Alex Morgan",
        amount: 1150,
        platformFee: 58,
        currency: "USD",
        method: "Escrow Card •••• 4242",
        status: "completed",
        createdAt: "2026-11-22T18:00:00Z",
        releasedAt: "2026-11-26T12:30:00Z",
    },
    {
        id: "pay-102",
        assignmentId: "assign-1",
        projectTitle: "Webflow marketing site refresh & CMS migration",
        milestoneTitle: "Milestone 3 — CMS Migration & QA",
        clientName: "Jordan Lee",
        freelancerName: "Alex Morgan",
        amount: 500,
        platformFee: 25,
        currency: "USD",
        method: "Escrow Card •••• 4242",
        status: "pending",
        createdAt: "2026-11-26T13:00:00Z",
    },
    {
        id: "pay-103",
        assignmentId: "assign-2",
        projectTitle: "Performance marketing funnel & analytics dashboard",
        milestoneTitle: "Full Contract Payout",
        clientName: "Jordan Lee",
        freelancerName: "Alex Morgan",
        amount: 1200,
        platformFee: 60,
        currency: "USD",
        method: "ACH Bank Transfer",
        status: "completed",
        createdAt: "2026-11-03T10:15:00Z",
        releasedAt: "2026-11-14T16:45:00Z",
    },
    {
        id: "pay-104",
        assignmentId: "assign-3",
        projectTitle: "Brand Guidelines & Social Kit",
        milestoneTitle: "Final Brand Book Delivery",
        clientName: "Harborline Labs",
        freelancerName: "Maya Chen",
        amount: 900,
        platformFee: 45,
        currency: "USD",
        method: "Escrow Card •••• 8819",
        status: "cancelled",
        createdAt: "2026-11-10T09:40:00Z",
    },
];

let mockReviews = [
    {
        id: "rev-1",
        assignmentId: "assign-2",
        projectTitle: "Performance marketing funnel & analytics dashboard",
        reviewerName: "Jordan Lee",
        revieweeName: "Alex Morgan",
        rating: 5,
        communication: 5,
        quality: 5,
        timeliness: 5,
        comment: "Clean execution, fast turnaround, and thorough analytics handoff documentation.",
        recommend: true,
        createdAt: "2026-11-15T10:00:00Z",
    },
];

const mockReportsByRange = {
    "7d": {
        range: "7d",
        grossVolume: 6450,
        netRevenue: 322,
        activeProjects: 14,
        completedAssignments: 6,
        proposalAcceptanceRate: 34,
        averageRating: 4.9,
        avgCompletionDays: 11,
        monthlyVolume: [
            { label: "Mon", volume: 850, payouts: 780 },
            { label: "Tue", volume: 1120, payouts: 980 },
            { label: "Wed", volume: 640, payouts: 590 },
            { label: "Thu", volume: 1450, payouts: 1320 },
            { label: "Fri", volume: 1290, payouts: 1180 },
            { label: "Sat", volume: 580, payouts: 520 },
            { label: "Sun", volume: 520, payouts: 490 },
        ],
        categories: [
            { name: "Development", projects: 6, volume: 2850, share: 44 },
            { name: "Design", projects: 4, volume: 1900, share: 29 },
            { name: "Writing", projects: 2, volume: 900, share: 14 },
            { name: "Marketing", projects: 2, volume: 800, share: 13 },
        ],
    },
    "30d": {
        range: "30d",
        grossVolume: 28450,
        netRevenue: 1422,
        activeProjects: 42,
        completedAssignments: 27,
        proposalAcceptanceRate: 31,
        averageRating: 4.9,
        avgCompletionDays: 14,
        monthlyVolume: [
            { label: "Wk 1", volume: 5200, payouts: 4850 },
            { label: "Wk 2", volume: 6850, payouts: 6320 },
            { label: "Wk 3", volume: 7400, payouts: 6910 },
            { label: "Wk 4", volume: 9000, payouts: 8420 },
        ],
        categories: [
            { name: "Development", projects: 18, volume: 13400, share: 47 },
            { name: "Design", projects: 12, volume: 7950, share: 28 },
            { name: "Marketing", projects: 7, volume: 4200, share: 15 },
            { name: "Writing", projects: 5, volume: 2900, share: 10 },
        ],
    },
    "90d": {
        range: "90d",
        grossVolume: 84200,
        netRevenue: 4210,
        activeProjects: 118,
        completedAssignments: 83,
        proposalAcceptanceRate: 29,
        averageRating: 4.8,
        avgCompletionDays: 16,
        monthlyVolume: [
            { label: "Sep", volume: 24100, payouts: 22500 },
            { label: "Oct", volume: 27800, payouts: 25900 },
            { label: "Nov", volume: 32300, payouts: 30100 },
        ],
        categories: [
            { name: "Development", projects: 52, volume: 40400, share: 48 },
            { name: "Design", projects: 34, volume: 23500, share: 28 },
            { name: "Marketing", projects: 19, volume: 12600, share: 15 },
            { name: "Writing", projects: 13, volume: 7700, share: 9 },
        ],
    },
};

function toEntityId(value) {
    if (value === null || value === undefined || value === "") return null;
    const text = String(value).trim();
    return /^\d+$/.test(text) ? Number(text) : text;
}

function normalizePaymentMethod(method) {
    const raw = String(method || "").trim().toLowerCase();
    if (raw === "card" || raw === "bank_transfer" || raw === "paypal") return raw;
    if (raw.includes("bank") || raw.includes("ach")) return "bank_transfer";
    if (raw.includes("paypal")) return "paypal";
    return "card";
}

function formatPaymentMethodLabel(method) {
    const raw = String(method || "").trim();
    const lower = raw.toLowerCase();
    if (lower === "card") return "Card";
    if (lower === "bank_transfer") return "Bank transfer";
    if (lower === "paypal") return "PayPal";
    return raw || "Escrow";
}

function normalizePayment(raw) {
    if (!raw || typeof raw !== "object") return raw;
    const amount = Number(raw.amount ?? raw.Amount ?? 0);
    const rawMethod = raw.paymentMethod ?? raw.PaymentMethod ?? raw.method ?? "";
    const assignmentId = toEntityId(raw.assignmentId ?? raw.AssignmentID);
    const transactionRef = raw.transactionRef ?? raw.TransactionRef ?? null;

    return {
        id: toEntityId(raw.id ?? raw.PaymentID),
        assignmentId,
        projectId: toEntityId(raw.projectId ?? raw.ProjectID),
        projectTitle: raw.projectTitle ?? raw.ProjectTitle ?? "",
        milestoneTitle:
            raw.milestoneTitle ??
            (transactionRef
                ? `Ref: ${transactionRef}`
                : assignmentId
                  ? `Assignment #${assignmentId}`
                  : "Project payment"),
        clientId: toEntityId(raw.clientId ?? raw.ClientID),
        clientName: raw.clientName ?? raw.ClientName ?? "",
        clientCompany: raw.clientCompany ?? raw.ClientCompany ?? null,
        freelancerId: toEntityId(raw.freelancerId ?? raw.FreelancerID),
        freelancerName: raw.freelancerName ?? raw.FreelancerName ?? "",
        amount,
        platformFee: Number(raw.platformFee ?? Math.round(amount * 0.05)),
        currency: raw.currency ?? raw.CurrencyCode ?? "USD",
        paymentMethod: normalizePaymentMethod(rawMethod),
        method: formatPaymentMethodLabel(rawMethod),
        transactionRef,
        status: String(raw.status ?? raw.PaymentStatus ?? "pending").toLowerCase(),
        createdAt: raw.createdAt ?? raw.CreatedAt ?? null,
        releasedAt: raw.releasedAt ?? raw.PaidAt ?? null,
        ...(raw.mock ? { mock: true } : {}),
    };
}

function normalizeReview(raw) {
    if (!raw || typeof raw !== "object") return raw;
    const rating = Number(raw.rating ?? raw.Rating ?? 0);

    return {
        id: toEntityId(raw.id ?? raw.ReviewID),
        assignmentId: toEntityId(raw.assignmentId ?? raw.AssignmentID),
        projectId: toEntityId(raw.projectId ?? raw.ProjectID),
        projectTitle: raw.projectTitle ?? raw.ProjectTitle ?? "",
        reviewerId: toEntityId(raw.reviewerId ?? raw.ReviewerID),
        reviewerName: raw.reviewerName ?? raw.ReviewerName ?? "",
        revieweeId: toEntityId(raw.revieweeId ?? raw.RevieweeID),
        revieweeName: raw.revieweeName ?? raw.RevieweeName ?? "",
        rating,
        comment: raw.comment ?? raw.Comment ?? "",
        recommend: raw.recommend ?? rating >= 4,
        createdAt: raw.createdAt ?? raw.CreatedAt ?? null,
        ...(raw.mock ? { mock: true } : {}),
    };
}

function toIsoDate(date) {
    return date.toISOString().slice(0, 10);
}

export async function getPayments(params = {}) {
    const query = new URLSearchParams();
    if (params.status && params.status !== "all") query.set("status", params.status);
    if (params.projectId) query.set("projectId", params.projectId);
    const qs = query.toString();
    const result = await request(`/payments${qs ? `?${qs}` : ""}`, {}, () => [...mockPayments]);
    const list = Array.isArray(result) ? result : result.data ?? result.payments ?? [...mockPayments];
    return list.map(normalizePayment);
}

export async function createPayment(payload) {
    try {
        const body = {
            projectId: Number(payload.projectId),
            assignmentId: Number(payload.assignmentId),
            amount: Number(payload.amount),
            paymentMethod: normalizePaymentMethod(payload.paymentMethod ?? payload.method),
            ...(payload.paymentStatus ? { paymentStatus: payload.paymentStatus } : {}),
            ...(payload.currencyCode || payload.currency
                ? { currencyCode: String(payload.currencyCode || payload.currency).toUpperCase() }
                : {}),
            ...(payload.transactionRef ? { transactionRef: String(payload.transactionRef).trim() } : {}),
        };
        const result = await request("/payments", {
            method: "POST",
            body: JSON.stringify(body),
        });
        return normalizePayment(result.data ?? result.payment ?? result);
    } catch (error) {
        if (error.status) throw error;
        const amount = Number(payload.amount || 0);
        const created = {
            ...payload,
            id: `pay-${Date.now().toString().slice(-4)}`,
            amount,
            platformFee: Math.round(amount * 0.05),
            status: "pending",
            createdAt: new Date().toISOString(),
            mock: true,
        };
        mockPayments = [created, ...mockPayments];
        return normalizePayment(created);
    }
}

async function updatePaymentStatus(paymentId, status, mockStatus) {
    try {
        const result = await request(`/payments/${encodeURIComponent(paymentId)}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        });
        return normalizePayment(result.data ?? result.payment ?? result);
    } catch (error) {
        if (error.status) throw error;
        mockPayments = mockPayments.map((item) =>
            String(item.id) === String(paymentId)
                ? {
                      ...item,
                      status: mockStatus,
                      ...(mockStatus === "completed" ? { releasedAt: new Date().toISOString() } : {}),
                  }
                : item,
        );
        const matched = mockPayments.find((item) => String(item.id) === String(paymentId));
        return normalizePayment(matched ?? { id: paymentId, status: mockStatus, mock: true });
    }
}

export async function releasePayment(paymentId) {
    return updatePaymentStatus(paymentId, "paid", "completed");
}

export async function cancelPayment(paymentId) {
    return updatePaymentStatus(paymentId, "failed", "cancelled");
}

export async function refundPayment(paymentId) {
    return updatePaymentStatus(paymentId, "refunded", "cancelled");
}

export async function getReviews(params = {}) {
    let path = "/reviews";
    if (params.userId) {
        path = `/reviews/user/${encodeURIComponent(params.userId)}`;
    } else if (params.projectId) {
        path = `/reviews/project/${encodeURIComponent(params.projectId)}`;
    } else if (params.mine) {
        path = "/reviews/me";
    } else if (params.limit) {
        path = `/reviews?limit=${encodeURIComponent(params.limit)}`;
    }

    const result = await request(path, {}, () => [...mockReviews]);
    if (Array.isArray(result)) return result.map(normalizeReview);
    if (Array.isArray(result.data)) return result.data.map(normalizeReview);
    if (result.data && Array.isArray(result.data.reviews)) return result.data.reviews.map(normalizeReview);
    if (result.data && Array.isArray(result.data.received)) {
        return [...result.data.received, ...(result.data.given || [])].map(normalizeReview);
    }
    return (result.reviews ?? [...mockReviews]).map(normalizeReview);
}

export async function submitReview(payload) {
    try {
        const body = {
            projectId: Number(payload.projectId),
            ...(payload.revieweeId ? { revieweeId: Number(payload.revieweeId) } : {}),
            rating: Number(payload.rating),
            ...(payload.comment ? { comment: String(payload.comment).trim() } : {}),
        };
        const result = await request("/reviews", {
            method: "POST",
            body: JSON.stringify(body),
        });
        return normalizeReview(result.data ?? result.review ?? result);
    } catch (error) {
        if (error.status) throw error;
        const created = {
            ...payload,
            id: `rev-${Date.now()}`,
            createdAt: new Date().toISOString(),
            mock: true,
        };
        mockReviews = [created, ...mockReviews];
        return normalizeReview(created);
    }
}

export async function getReportsSummary(range = "30d") {
    const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
    const now = new Date();
    const fromDate = new Date(now.getTime() - days * 86400000);
    const qs = `from=${encodeURIComponent(toIsoDate(fromDate))}&to=${encodeURIComponent(toIsoDate(now))}`;

    try {
        const [projectRes, userRes, demandRes, revenueRes, reviewsRes] = await Promise.all([
            request(`/reports/project-activity?${qs}`),
            request(`/reports/user-activity?${qs}`),
            request(`/reports/skill-service-demand?${qs}`),
            request(`/reports/revenue?${qs}`),
            request("/reviews?limit=50").catch(() => ({ data: [] })),
        ]);

        const projectData = projectRes.data ?? projectRes;
        const userData = userRes.data ?? userRes;
        const demandData = demandRes.data ?? demandRes;
        const revenueData = revenueRes.data ?? revenueRes;
        const reviewItems = Array.isArray(reviewsRes.data) ? reviewsRes.data : [];

        const revSummary = revenueData.summary ?? {};
        const paidRevenue = Number(revSummary.totalRevenue || 0);
        const pendingAmount = Number(revSummary.pendingAmount || 0);
        const grossVolume = paidRevenue + pendingAmount;

        const byStatus = Array.isArray(projectData.byStatus) ? projectData.byStatus : [];
        const activeProjects = byStatus
            .filter((item) => item.status === "open" || item.status === "in_progress")
            .reduce((sum, item) => sum + Number(item.count || 0), 0);

        const topFreelancers = Array.isArray(userData.topFreelancers) ? userData.topFreelancers : [];
        const completedAssignments = topFreelancers.reduce(
            (sum, item) => sum + Number(item.completedAssignments || 0),
            0,
        );

        const proposalsPerUser = Array.isArray(userData.proposalsPerUser) ? userData.proposalsPerUser : [];
        const totalProposals = proposalsPerUser.reduce((sum, item) => sum + Number(item.totalProposals || 0), 0);
        const acceptedProposals = proposalsPerUser.reduce(
            (sum, item) => sum + Number(item.acceptedProposals || 0),
            0,
        );
        const proposalAcceptanceRate =
            totalProposals > 0 ? Math.round((acceptedProposals / totalProposals) * 100) : 0;

        const avgFromReviews =
            reviewItems.length > 0
                ? reviewItems.reduce((sum, item) => sum + Number(item.Rating ?? item.rating ?? 0), 0) /
                  reviewItems.length
                : 0;

        const monthlyVolume = (revenueData.revenuePerMonth || []).map((row) => ({
            label: row.month,
            volume: Number(row.revenue || 0),
            payouts: Number(row.revenue || 0),
        }));

        const categoryTotals = new Map();
        for (const entry of [...(demandData.topSkills || []), ...(demandData.topServices || [])]) {
            const name = entry.categoryName || "Other";
            const current = categoryTotals.get(name) || { name, projects: 0, volume: 0 };
            current.projects += Number(entry.requestCount || 0);
            categoryTotals.set(name, current);
        }
        const totalDemandCount = Array.from(categoryTotals.values()).reduce(
            (sum, item) => sum + item.projects,
            0,
        );
        const categories = Array.from(categoryTotals.values()).map((item) => ({
            ...item,
            share: totalDemandCount > 0 ? Math.round((item.projects / totalDemandCount) * 100) : 0,
        }));

        return {
            range,
            grossVolume,
            netRevenue: Math.round(paidRevenue * 0.05),
            activeProjects,
            completedAssignments,
            proposalAcceptanceRate,
            averageRating: Number(avgFromReviews.toFixed(1)),
            avgCompletionDays: null,
            monthlyVolume,
            categories,
        };
    } catch (error) {
        if (error.status) throw error;
        return mockReportsByRange[range] || mockReportsByRange["30d"];
    }
}
