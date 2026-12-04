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

function toEntityId(value) {
    if (value === null || value === undefined || value === "") return null;
    const text = String(value).trim();
    return /^\d+$/.test(text) ? Number(text) : text;
}

function normalizeProposal(raw) {
    if (!raw || typeof raw !== "object") return raw;
    const ratingRaw = raw.freelancerRating ?? raw.FreelancerAverageRating;

    return {
        id: toEntityId(raw.id ?? raw.ProposalID),
        projectId: toEntityId(raw.projectId ?? raw.ProjectID),
        projectTitle: raw.projectTitle ?? raw.ProjectTitle ?? "",
        projectStatus: raw.projectStatus ?? raw.ProjectStatus ?? null,
        projectDeadline: raw.projectDeadline ?? raw.ProjectDeadline ?? null,
        clientName: raw.clientName ?? raw.ClientOrganization ?? raw.ClientContactName ?? "",
        freelancerId: toEntityId(raw.freelancerId ?? raw.FreelancerID),
        freelancerName: raw.freelancerName ?? raw.FreelancerName ?? "",
        freelancerHeadline:
            raw.freelancerHeadline ??
            (raw.ExperienceYears != null
                ? `${raw.ExperienceYears} years AI experience`
                : "Marketplace freelancer"),
        freelancerRating:
            ratingRaw === null || ratingRaw === undefined || ratingRaw === ""
                ? null
                : Number(ratingRaw),
        portfolioUrl: raw.portfolioUrl ?? raw.PortfolioURL ?? "",
        bidAmount: Number(raw.bidAmount ?? raw.ProposedAmount ?? 0),
        currency: raw.currency ?? raw.CurrencyCode ?? "USD",
        estimatedDays: raw.estimatedDays ?? raw.EstimatedDays ?? null,
        coverLetter: raw.coverLetter ?? raw.CoverLetter ?? "",
        status: String(raw.status ?? raw.ProposalStatus ?? raw.Status ?? "pending").toLowerCase(),
        createdAt: raw.createdAt ?? raw.SubmittedAt ?? null,
        assignmentId: toEntityId(raw.assignmentId ?? raw.AssignmentID),
        ...(raw.mock ? { mock: true } : {}),
    };
}

function buildAssignmentTimeline(raw, status) {
    if (Array.isArray(raw.timeline)) return raw.timeline;
    const entries = [];
    const key = raw.AssignmentID ?? raw.id ?? "1";
    const assignedAt = raw.assignedAt ?? raw.AssignedAt;
    const startedAt = raw.startedAt ?? raw.StartedAt;
    const completedAt = raw.completedAt ?? raw.CompletedAt;

    if (assignedAt) {
        entries.push({
            id: `assigned-${key}`,
            label: "Proposal accepted & assignment created",
            at: assignedAt,
        });
    }
    if (startedAt) {
        entries.push({
            id: `started-${key}`,
            label: "Work started on assignment",
            at: startedAt,
        });
    }
    if (completedAt) {
        entries.push({
            id: `completed-${key}`,
            label: "Deliverables approved & assignment completed",
            at: completedAt,
        });
    } else if (status === "submitted") {
        entries.push({
            id: `submitted-${key}`,
            label: "Deliverables submitted for client review",
            at: startedAt || assignedAt || null,
        });
    } else if (status === "cancelled") {
        entries.push({
            id: `cancelled-${key}`,
            label: "Assignment cancelled",
            at: startedAt || assignedAt || null,
        });
    }
    return entries;
}

function normalizeAssignment(raw) {
    if (!raw || typeof raw !== "object") return raw;
    const status = String(raw.status ?? raw.AssignmentStatus ?? raw.Status ?? "assigned").toLowerCase();

    return {
        id: toEntityId(raw.id ?? raw.AssignmentID),
        projectId: toEntityId(raw.projectId ?? raw.ProjectID),
        projectTitle: raw.projectTitle ?? raw.ProjectTitle ?? "",
        projectDescription: raw.projectDescription ?? raw.ProjectDescription ?? "",
        projectStatus: raw.projectStatus ?? raw.ProjectStatus ?? null,
        proposalId: toEntityId(raw.proposalId ?? raw.ProposalID),
        clientId: toEntityId(raw.clientId ?? raw.ClientID),
        clientName: raw.clientName ?? raw.ClientOrganization ?? raw.ClientContactName ?? "",
        freelancerId: toEntityId(raw.freelancerId ?? raw.FreelancerID),
        freelancerName: raw.freelancerName ?? raw.FreelancerName ?? "",
        agreedAmount: Number(raw.agreedAmount ?? raw.AgreedAmount ?? 0),
        currency: raw.currency ?? raw.CurrencyCode ?? "USD",
        estimatedDays: raw.estimatedDays ?? raw.EstimatedDays ?? null,
        status,
        dueDate: raw.dueDate ?? raw.ProjectDeadline ?? null,
        assignedAt: raw.assignedAt ?? raw.AssignedAt ?? null,
        startedAt: raw.startedAt ?? raw.StartedAt ?? null,
        completedAt: raw.completedAt ?? raw.CompletedAt ?? null,
        coverLetter: raw.coverLetter ?? raw.CoverLetter ?? "",
        deliverableNote: raw.deliverableNote ?? "",
        deliverableUrl: raw.deliverableUrl ?? raw.FreelancerPortfolioURL ?? "",
        reviewed: Boolean(raw.reviewed),
        milestones: Array.isArray(raw.milestones) ? raw.milestones : [],
        timeline: buildAssignmentTimeline(raw, status),
        ...(raw.mock ? { mock: true } : {}),
    };
}

export async function submitProposal(projectId, payload) {
    try {
        const body = {
            projectId: Number(projectId),
            coverLetter: String(payload.coverLetter || "").trim(),
            proposedAmount: Number(payload.proposedAmount ?? payload.bidAmount),
            currencyCode: String(payload.currencyCode ?? payload.currency ?? "USD").trim().toUpperCase(),
            ...(payload.estimatedDays !== undefined && payload.estimatedDays !== null && payload.estimatedDays !== ""
                ? { estimatedDays: Number(payload.estimatedDays) }
                : {}),
        };
        const result = await request("/proposals", {
            method: "POST",
            body: JSON.stringify(body),
        });
        return normalizeProposal(result.proposal ?? result);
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
        return normalizeProposal(created);
    }
}

export async function getMyProposals(userId) {
    const fallback = () =>
        userId ? mockProposals.filter((item) => String(item.freelancerId) === String(userId)) : [...mockProposals];
    const result = await request("/proposals/my", {}, fallback);
    const list = Array.isArray(result) ? result : result.proposals ?? fallback();
    return list.map(normalizeProposal);
}

export async function withdrawProposal(proposalId) {
    try {
        const result = await request(`/proposals/${encodeURIComponent(proposalId)}/withdraw`, {
            method: "PATCH",
        });
        return normalizeProposal(result.proposal ?? result);
    } catch (error) {
        if (error.status) throw error;
        mockProposals = mockProposals.map((item) =>
            String(item.id) === String(proposalId) ? { ...item, status: "withdrawn" } : item,
        );
        const found = mockProposals.find((item) => String(item.id) === String(proposalId));
        return normalizeProposal(found ?? { id: proposalId, status: "withdrawn" });
    }
}

export async function getProjectProposals(projectId) {
    const fallback = () => mockProposals.filter((item) => String(item.projectId) === String(projectId));
    const result = await request(`/proposals/project/${encodeURIComponent(projectId)}`, {}, fallback);
    const list = Array.isArray(result) ? result : result.proposals ?? fallback();
    return list.map(normalizeProposal);
}

export async function acceptProposal(proposalId) {
    try {
        const result = await request(`/proposals/${encodeURIComponent(proposalId)}/accept`, {
            method: "POST",
        });
        return {
            ...result,
            proposal: result.proposal ? normalizeProposal(result.proposal) : undefined,
            assignment: result.assignment ? normalizeAssignment(result.assignment) : null,
        };
    } catch (error) {
        if (error.status) throw error;
        const target = mockProposals.find((item) => String(item.id) === String(proposalId));
        const assignmentId = `assign-${Date.now()}`;
        let assignment = null;

        if (target) {
            mockProposals = mockProposals.map((item) => {
                if (String(item.id) === String(proposalId)) return { ...item, status: "accepted", assignmentId };
                if (String(item.projectId) === String(target.projectId) && item.status === "pending") {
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
            proposal: normalizeProposal(mockProposals.find((item) => String(item.id) === String(proposalId))),
            assignment: assignment ? normalizeAssignment(assignment) : null,
            mock: true,
        };
    }
}

export async function rejectProposal(proposalId) {
    try {
        const result = await request(`/proposals/${encodeURIComponent(proposalId)}/reject`, {
            method: "PATCH",
        });
        return {
            ...result,
            proposal: result.proposal ? normalizeProposal(result.proposal) : undefined,
        };
    } catch (error) {
        if (error.status) throw error;
        mockProposals = mockProposals.map((item) =>
            String(item.id) === String(proposalId) ? { ...item, status: "rejected" } : item,
        );
        return {
            proposal: normalizeProposal(mockProposals.find((item) => String(item.id) === String(proposalId))),
            mock: true,
        };
    }
}

export async function getMyAssignments() {
    const result = await request("/assignments/my", {}, () => [...mockAssignments]);
    const list = Array.isArray(result) ? result : result.assignments ?? [...mockAssignments];
    return list.map(normalizeAssignment);
}

export async function getAssignmentById(assignmentId) {
    const fallback = () => mockAssignments.find((item) => String(item.id) === String(assignmentId)) || null;
    const result = await request(`/assignments/${encodeURIComponent(assignmentId)}`, {}, fallback);
    if (!result) return null;
    const item = result.assignment ?? result;
    return item ? normalizeAssignment(item) : null;
}

export async function updateAssignmentStatus(assignmentId, payload) {
    try {
        const result = await request(`/assignments/${encodeURIComponent(assignmentId)}/status`, {
            method: "PATCH",
            body: JSON.stringify(payload),
        });
        return normalizeAssignment(result.assignment ?? result);
    } catch (error) {
        if (error.status) throw error;
        mockAssignments = mockAssignments.map((item) => {
            if (String(item.id) !== String(assignmentId)) return item;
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
        return normalizeAssignment(mockAssignments.find((item) => String(item.id) === String(assignmentId)));
    }
}

export async function toggleAssignmentMilestone(assignmentId, milestoneId) {
    try {
        const result = await request(
            `/assignments/${encodeURIComponent(assignmentId)}/milestones/${encodeURIComponent(milestoneId)}`,
            { method: "PATCH" },
        );
        return normalizeAssignment(result.assignment ?? result);
    } catch (error) {
        if (error.status) throw error;
        mockAssignments = mockAssignments.map((item) => {
            if (String(item.id) !== String(assignmentId)) return item;
            return {
                ...item,
                milestones: (item.milestones || []).map((milestone) =>
                    milestone.id === milestoneId
                        ? { ...milestone, completed: !milestone.completed }
                        : milestone,
                ),
            };
        });
        return normalizeAssignment(mockAssignments.find((item) => String(item.id) === String(assignmentId)));
    }
}
