// FILE: client/src/features/proposals-assignments/proposalAssignments.api.js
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

let mockProposals = [
    {
        id: "prop-1",
        projectId: "proj-1",
        projectTitle: "Design system & responsive web app UI in Figma",
        clientName: "Jordan Lee",
        freelancerId: "demo-freelancer",
        freelancerName: "Alex Morgan",
        freelancerHeadline: "Product designer & no-code developer",
        freelancerRating: 4.9,
        bidAmount: 2150,
        currency: "USD",
        estimatedDays: 18,
        coverLetter:
            "I recently architected a multi-brand Figma token system and 16 responsive SaaS views for an analytics platform. I can share interactive prototypes within week one and deliver full developer handoff docs.",
        portfolioUrl: "https://example.com/portfolio",
        status: "pending",
        createdAt: "2026-11-25T11:20:00Z",
    },
    {
        id: "prop-2",
        projectId: "proj-2",
        projectTitle: "Full-stack React + Node.js customer portal",
        clientName: "Elena Vance",
        freelancerId: "demo-freelancer",
        freelancerName: "Alex Morgan",
        freelancerHeadline: "Product designer & no-code developer",
        freelancerRating: 4.9,
        bidAmount: 3800,
        currency: "USD",
        estimatedDays: 30,
        coverLetter:
            "Happy to collaborate on the UI architecture and React portal frontend, complete with clean role-based views, accessible forms, and smooth loading states.",
        portfolioUrl: "https://example.com/portfolio",
        status: "pending",
        createdAt: "2026-11-26T15:45:00Z",
    },
    {
        id: "prop-3",
        projectId: "proj-1",
        projectTitle: "Design system & responsive web app UI in Figma",
        clientName: "Jordan Lee",
        freelancerId: "freelancer-2",
        freelancerName: "Maya Chen",
        freelancerHeadline: "Brand & product designer",
        freelancerRating: 5.0,
        bidAmount: 2350,
        currency: "USD",
        estimatedDays: 14,
        coverLetter:
            "Design systems are my core specialty. I will structure atomic Figma variables, dark/light readiness, and clickable edge-case prototypes.",
        portfolioUrl: "https://example.com/maya",
        status: "pending",
        createdAt: "2026-11-25T16:10:00Z",
    },
    {
        id: "prop-4",
        projectId: "proj-4",
        projectTitle: "Webflow marketing site refresh & CMS migration",
        clientName: "Jordan Lee",
        freelancerId: "demo-freelancer",
        freelancerName: "Alex Morgan",
        freelancerHeadline: "Product designer & no-code developer",
        freelancerRating: 4.9,
        bidAmount: 1650,
        currency: "USD",
        estimatedDays: 14,
        coverLetter:
            "I can migrate all 40 posts with clean semantic classes, preserve every URL redirect, and hit 95+ Lighthouse performance.",
        status: "accepted",
        assignmentId: "assign-1",
        createdAt: "2026-11-18T14:00:00Z",
    },
];

let mockAssignments = [
    {
        id: "assign-1",
        projectId: "proj-4",
        projectTitle: "Webflow marketing site refresh & CMS migration",
        proposalId: "prop-4",
        clientId: "demo-client",
        clientName: "Jordan Lee",
        freelancerId: "demo-freelancer",
        freelancerName: "Alex Morgan",
        agreedAmount: 1650,
        currency: "USD",
        status: "in_progress",
        dueDate: "2026-12-15",
        startedAt: "2026-11-19T09:00:00Z",
        deliverableNote: "",
        deliverableUrl: "",
        reviewed: false,
        milestones: [
            { id: "m-1", title: "Audit existing pages & URL map", amount: 450, completed: true },
            { id: "m-2", title: "Rebuild responsive Webflow templates", amount: 700, completed: true },
            { id: "m-3", title: "CMS migration, 301 redirects & QA", amount: 500, completed: false },
        ],
        timeline: [
            { id: "t-1", label: "Proposal accepted & assignment created", at: "2026-11-19T09:00:00Z" },
            { id: "t-2", label: "Milestone 1 completed: URL map approved", at: "2026-11-22T17:30:00Z" },
            { id: "t-3", label: "Milestone 2 completed: Responsive templates ready", at: "2026-11-26T12:15:00Z" },
        ],
    },
    {
        id: "assign-2",
        projectId: "proj-5",
        projectTitle: "Performance marketing funnel & analytics dashboard",
        proposalId: "prop-5",
        clientId: "demo-client",
        clientName: "Jordan Lee",
        freelancerId: "demo-freelancer",
        freelancerName: "Alex Morgan",
        agreedAmount: 1200,
        currency: "USD",
        status: "completed",
        dueDate: "2026-11-15",
        startedAt: "2026-11-03T10:00:00Z",
        completedAt: "2026-11-14T16:40:00Z",
        deliverableNote: "Final Looker Studio dashboard and GA4 tag configuration delivered.",
        deliverableUrl: "https://example.com/deliverables/funnel-report",
        reviewed: false,
        milestones: [
            { id: "m-4", title: "Event taxonomy & GA4 setup", amount: 600, completed: true },
            { id: "m-5", title: "Attribution dashboard & handoff", amount: 600, completed: true },
        ],
        timeline: [
            { id: "t-4", label: "Assignment started", at: "2026-11-03T10:00:00Z" },
            { id: "t-5", label: "Final deliverables submitted", at: "2026-11-13T15:00:00Z" },
            { id: "t-6", label: "Client approved & marked completed", at: "2026-11-14T16:40:00Z" },
        ],
    },
];

export async function submitProposal(projectId, payload) {
    try {
        const result = await request(`/projects/${encodeURIComponent(projectId)}/proposals`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
        return result.proposal ?? result;
    } catch (error) {
        if (error.status) throw error;
        const created = {
            ...payload,
            id: `prop-${Date.now()}`,
            projectId,
            status: "pending",
            createdAt: new Date().toISOString(),
            mock: true,
        };
        mockProposals = [created, ...mockProposals];
        return created;
    }
}

export async function getMyProposals(userId) {
    const fallback = () =>
        userId ? mockProposals.filter((item) => item.freelancerId === userId) : [...mockProposals];
    const result = await request("/proposals/my", {}, fallback);
    return Array.isArray(result) ? result : result.proposals ?? fallback();
}

export async function withdrawProposal(proposalId) {
    try {
        const result = await request(`/proposals/${encodeURIComponent(proposalId)}/withdraw`, {
            method: "PATCH",
        });
        return result.proposal ?? result;
    } catch (error) {
        if (error.status) throw error;
        mockProposals = mockProposals.map((item) =>
            item.id === proposalId ? { ...item, status: "withdrawn" } : item,
        );
        return mockProposals.find((item) => item.id === proposalId) ?? { id: proposalId, status: "withdrawn" };
    }
}

export async function getProjectProposals(projectId) {
    const fallback = () => mockProposals.filter((item) => item.projectId === projectId);
    const result = await request(`/projects/${encodeURIComponent(projectId)}/proposals`, {}, fallback);
    return Array.isArray(result) ? result : result.proposals ?? fallback();
}

export async function acceptProposal(proposalId) {
    try {
        return await request(`/proposals/${encodeURIComponent(proposalId)}/accept`, {
            method: "POST",
        });
    } catch (error) {
        if (error.status) throw error;
        const target = mockProposals.find((item) => item.id === proposalId);
        const assignmentId = `assign-${Date.now()}`;
        let assignment = null;

        if (target) {
            mockProposals = mockProposals.map((item) => {
                if (item.id === proposalId) return { ...item, status: "accepted", assignmentId };
                if (item.projectId === target.projectId && item.status === "pending") {
                    return { ...item, status: "rejected" };
                }
                return item;
            });

            assignment = {
                id: assignmentId,
                projectId: target.projectId,
                projectTitle: target.projectTitle || "Project assignment",
                proposalId: target.id,
                clientId: "demo-client",
                clientName: target.clientName || "Client",
                freelancerId: target.freelancerId,
                freelancerName: target.freelancerName,
                agreedAmount: target.bidAmount,
                currency: target.currency || "USD",
                status: "assigned",
                dueDate: new Date(Date.now() + Number(target.estimatedDays || 14) * 86400000)
                    .toISOString()
                    .slice(0, 10),
                startedAt: new Date().toISOString(),
                deliverableNote: "",
                deliverableUrl: "",
                reviewed: false,
                milestones: [
                    { id: `m-${Date.now()}-1`, title: "Kickoff & initial draft", amount: Math.round(target.bidAmount * 0.4), completed: false },
                    { id: `m-${Date.now()}-2`, title: "Final delivery & sign-off", amount: Math.round(target.bidAmount * 0.6), completed: false },
                ],
                timeline: [
                    { id: `t-${Date.now()}`, label: "Proposal accepted & assignment created", at: new Date().toISOString() },
                ],
            };
            mockAssignments = [assignment, ...mockAssignments];
        }

        return {
            proposal: mockProposals.find((item) => item.id === proposalId),
            assignment,
            mock: true,
        };
    }
}

export async function rejectProposal(proposalId) {
    try {
        return await request(`/proposals/${encodeURIComponent(proposalId)}/reject`, {
            method: "POST",
        });
    } catch (error) {
        if (error.status) throw error;
        mockProposals = mockProposals.map((item) =>
            item.id === proposalId ? { ...item, status: "rejected" } : item,
        );
        return { proposal: mockProposals.find((item) => item.id === proposalId), mock: true };
    }
}

export async function getMyAssignments() {
    const result = await request("/assignments/my", {}, () => [...mockAssignments]);
    return Array.isArray(result) ? result : result.assignments ?? [...mockAssignments];
}

export async function getAssignmentById(assignmentId) {
    const fallback = () => mockAssignments.find((item) => item.id === assignmentId) || null;
    const result = await request(`/assignments/${encodeURIComponent(assignmentId)}`, {}, fallback);
    if (!result) return null;
    return result.assignment ?? result;
}

export async function updateAssignmentStatus(assignmentId, payload) {
    try {
        const result = await request(`/assignments/${encodeURIComponent(assignmentId)}/status`, {
            method: "PATCH",
            body: JSON.stringify(payload),
        });
        return result.assignment ?? result;
    } catch (error) {
        if (error.status) throw error;
        mockAssignments = mockAssignments.map((item) => {
            if (item.id !== assignmentId) return item;
            const labelMap = {
                in_progress: payload.deliverableNote || "Work moved to in progress",
                submitted: "Deliverables submitted for client review",
                completed: "Client approved deliverables & completed assignment",
                cancelled: "Assignment cancelled",
            };
            const nextTimeline = [
                ...(item.timeline || []),
                {
                    id: `t-${Date.now()}`,
                    label: labelMap[payload.status] || `Status updated to ${payload.status}`,
                    at: new Date().toISOString(),
                },
            ];
            return {
                ...item,
                ...payload,
                completedAt: payload.status === "completed" ? new Date().toISOString() : item.completedAt,
                timeline: nextTimeline,
            };
        });
        return mockAssignments.find((item) => item.id === assignmentId);
    }
}

export async function toggleAssignmentMilestone(assignmentId, milestoneId) {
    try {
        const result = await request(
            `/assignments/${encodeURIComponent(assignmentId)}/milestones/${encodeURIComponent(milestoneId)}`,
            { method: "PATCH" },
        );
        return result.assignment ?? result;
    } catch (error) {
        if (error.status) throw error;
        mockAssignments = mockAssignments.map((item) => {
            if (item.id !== assignmentId) return item;
            return {
                ...item,
                milestones: (item.milestones || []).map((milestone) =>
                    milestone.id === milestoneId
                        ? { ...milestone, completed: !milestone.completed }
                        : milestone,
                ),
            };
        });
        return mockAssignments.find((item) => item.id === assignmentId);
    }
}
