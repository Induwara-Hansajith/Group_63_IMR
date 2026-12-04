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
            ...(token ? { Authorization: `bearer ${token}` } : {}),
            ...options.headers,
        },
    }).catch(() => null);

    if (!response) {
        if (fallback !== undefined) return typeof fallback === "function" ? fallback() : fallback;
        throw new Error("The server is unavailable. Please try again.");
    }

    const raw = await response.text();
    let data = {};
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

export async function getPayments(params = {}) {
    const query = new URLSearchParams();
    if (params.status && params.status !== "all") query.set("status", params.status);
    const qs = query.toString();
    const result = await request(`/payments${qs ? `?${qs}` : ""}`, {}, () => [...mockPayments]);
    return Array.isArray(result) ? result : result.payments ?? [...mockPayments];
}

export async function createPayment(payload) {
    try {
        const result = await request("/payments", {
            method: "POST",
            body: JSON.stringify(payload),
        });
        return result.payment ?? result;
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
        return created;
    }
}

export async function releasePayment(paymentId) {
    try {
        const result = await request(`/payments/${encodeURIComponent(paymentId)}/release`, {
            method: "POST",
        });
        return result.payment ?? result;
    } catch (error) {
        if (error.status) throw error;
        mockPayments = mockPayments.map((item) =>
            item.id === paymentId
                ? { ...item, status: "completed", releasedAt: new Date().toISOString() }
                : item,
        );
        return mockPayments.find((item) => item.id === paymentId);
    }
}

export async function refundPayment(paymentId) {
    try {
        const result = await request(`/payments/${encodeURIComponent(paymentId)}/refund`, {
            method: "POST",
        });
        return result.payment ?? result;
    } catch (error) {
        if (error.status) throw error;
        mockPayments = mockPayments.map((item) =>
            item.id === paymentId ? { ...item, status: "cancelled" } : item,
        );
        return mockPayments.find((item) => item.id === paymentId);
    }
}

export async function getReviews(params = {}) {
    const query = new URLSearchParams();
    if (params.userId) query.set("userId", params.userId);
    const qs = query.toString();
    const result = await request(`/reviews${qs ? `?${qs}` : ""}`, {}, () => [...mockReviews]);
    return Array.isArray(result) ? result : result.reviews ?? [...mockReviews];
}

export async function submitReview(payload) {
    try {
        const result = await request("/reviews", {
            method: "POST",
            body: JSON.stringify(payload),
        });
        return result.review ?? result;
    } catch (error) {
        if (error.status) throw error;
        const created = {
            ...payload,
            id: `rev-${Date.now()}`,
            createdAt: new Date().toISOString(),
            mock: true,
        };
        mockReviews = [created, ...mockReviews];
        return created;
    }
}

export async function getReportsSummary(range = "30d") {
    const fallback = () => mockReportsByRange[range] || mockReportsByRange["30d"];
    const result = await request(`/reports/summary?range=${encodeURIComponent(range)}`, {}, fallback);
    return result.summary ?? result;
}
