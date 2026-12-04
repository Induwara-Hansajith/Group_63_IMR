// FILE: client/src/features/projects/projects.api.js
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

let mockProjects = [
    {
        id: "proj-1",
        title: "Design system & responsive web app UI in Figma",
        description:
            "We are building a B2B SaaS analytics workspace and need a senior product designer to establish a clean component library, interactive prototypes, and responsive layouts for desktop and mobile.",
        category: "Design",
        budgetType: "fixed",
        budgetMin: 1800,
        budgetMax: 2500,
        currency: "USD",
        duration: "3 weeks",
        deadline: "2026-12-20",
        experienceLevel: "expert",
        status: "open",
        skills: ["Figma", "Design Systems", "UI/UX", "Prototyping"],
        proposalsCount: 7,
        clientId: "demo-client",
        clientName: "Jordan Lee",
        clientCompany: "Northstar Studio",
        clientRating: 4.9,
        createdAt: "2026-11-24T10:15:00Z",
        deliverables: [
            "Tokenized Figma design system (colors, typography, spacing)",
            "12 responsive application screens with edge states",
            "Developer handoff documentation",
        ],
    },
    {
        id: "proj-2",
        title: "Full-stack React + Node.js customer portal",
        description:
            "Looking for an experienced React and Node.js developer to build a client onboarding portal with role-based authentication, file uploads, and status tracking.",
        category: "Development",
        budgetType: "fixed",
        budgetMin: 3200,
        budgetMax: 4500,
        currency: "USD",
        duration: "5 weeks",
        deadline: "2027-01-10",
        experienceLevel: "expert",
        status: "open",
        skills: ["React", "Node.js", "PostgreSQL", "Tailwind CSS"],
        proposalsCount: 11,
        clientId: "client-2",
        clientName: "Elena Vance",
        clientCompany: "Harborline Labs",
        clientRating: 4.8,
        createdAt: "2026-11-26T08:30:00Z",
        deliverables: [
            "Responsive React frontend integrated with REST APIs",
            "Role-based access control and audit activity feed",
            "Automated test suite and deployment README",
        ],
    },
    {
        id: "proj-3",
        title: "Technical SEO audit & product launch copywriting",
        description:
            "We need a sharp B2B SaaS writer to rewrite our homepage, three feature landing pages, and build a keyword-backed editorial brief for Q1.",
        category: "Writing",
        budgetType: "hourly",
        budgetMin: 55,
        budgetMax: 80,
        currency: "USD",
        duration: "2 weeks",
        deadline: "2026-12-12",
        experienceLevel: "intermediate",
        status: "open",
        skills: ["Copywriting", "SEO", "Content Strategy"],
        proposalsCount: 5,
        clientId: "client-3",
        clientName: "Marcus Chen",
        clientCompany: "Beacon Cloud",
        clientRating: 5.0,
        createdAt: "2026-11-27T14:00:00Z",
        deliverables: [
            "Messaging hierarchy & brand voice sheet",
            "Homepage + 3 landing page drafts",
            "Technical SEO recommendations checklist",
        ],
    },
    {
        id: "proj-4",
        title: "Webflow marketing site refresh & CMS migration",
        description:
            "Refresh our existing marketing website in Webflow, migrate 40 blog articles cleanly, and optimize Core Web Vitals.",
        category: "Development",
        budgetType: "fixed",
        budgetMin: 1400,
        budgetMax: 1900,
        currency: "USD",
        duration: "2 weeks",
        deadline: "2026-12-15",
        experienceLevel: "intermediate",
        status: "in_progress",
        assignmentId: "assign-1",
        skills: ["Webflow", "CMS", "SEO", "Responsive Design"],
        proposalsCount: 9,
        clientId: "demo-client",
        clientName: "Jordan Lee",
        clientCompany: "Northstar Studio",
        clientRating: 4.9,
        createdAt: "2026-11-18T09:00:00Z",
        deliverables: [
            "Updated Webflow templates and CMS collections",
            "301 redirects & metadata verification",
        ],
    },
    {
        id: "proj-5",
        title: "Performance marketing funnel & analytics dashboard",
        description:
            "Set up conversion tracking, clean attribution reporting, and paid acquisition creatives for our upcoming marketplace campaign.",
        category: "Marketing",
        budgetType: "fixed",
        budgetMin: 950,
        budgetMax: 1350,
        currency: "USD",
        duration: "10 days",
        deadline: "2026-12-08",
        experienceLevel: "intermediate",
        status: "completed",
        assignmentId: "assign-2",
        skills: ["Analytics", "Paid Social", "Conversion Optimization"],
        proposalsCount: 6,
        clientId: "demo-client",
        clientName: "Jordan Lee",
        clientCompany: "Northstar Studio",
        clientRating: 4.9,
        createdAt: "2026-11-02T11:20:00Z",
        deliverables: [
            "GA4 & event tracking plan",
            "Weekly campaign performance dashboard",
        ],
    },
];

export function formatCurrencyAmount(amount, currency = "USD") {
    const value = Number(amount || 0);
    if (currency === "LKR") return `LKR ${value.toLocaleString()}`;
    if (currency === "EUR") return `€${value.toLocaleString()}`;
    return `$${value.toLocaleString()}`;
}

export async function getProjects(params = {}) {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.category && params.category !== "All") query.set("category", params.category);
    if (params.status && params.status !== "all") query.set("status", params.status);
    if (params.mine) query.set("mine", "true");

    const qs = query.toString();
    const result = await request(`/projects${qs ? `?${qs}` : ""}`, {}, () => [...mockProjects]);
    const list = Array.isArray(result) ? result : result.projects ?? [...mockProjects];
    return list;
}

export async function getProjectById(projectId) {
    const fallbackProject = () => mockProjects.find((p) => p.id === projectId) || null;
    const result = await request(`/projects/${encodeURIComponent(projectId)}`, {}, fallbackProject);
    if (!result) return null;
    return result.project ?? result;
}

export async function createProject(payload) {
    try {
        const result = await request("/projects", {
            method: "POST",
            body: JSON.stringify(payload),
        });
        return result.project ?? result;
    } catch (error) {
        if (error.status) throw error;
        const created = {
            ...payload,
            id: `proj-${Date.now()}`,
            status: "open",
            proposalsCount: 0,
            createdAt: new Date().toISOString(),
            clientRating: 4.9,
            mock: true,
        };
        mockProjects = [created, ...mockProjects];
        return created;
    }
}

export async function updateProject(projectId, updates) {
    try {
        const result = await request(`/projects/${encodeURIComponent(projectId)}`, {
            method: "PUT",
            body: JSON.stringify(updates),
        });
        return result.project ?? result;
    } catch (error) {
        if (error.status) throw error;
        mockProjects = mockProjects.map((project) =>
            project.id === projectId ? { ...project, ...updates } : project,
        );
        return mockProjects.find((project) => project.id === projectId) ?? { id: projectId, ...updates, mock: true };
    }
}

export async function deleteProject(projectId) {
    try {
        return await request(`/projects/${encodeURIComponent(projectId)}`, {
            method: "DELETE",
        });
    } catch (error) {
        if (error.status) throw error;
        mockProjects = mockProjects.filter((project) => project.id !== projectId);
        return { success: true, mock: true };
    }
}
