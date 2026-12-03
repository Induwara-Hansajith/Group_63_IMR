// FILE: client/src/features/skills-services/skillsServices.api.js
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
        throw error;
    }
    return data;
}

const mockSkills = [
    { id: "skill-1", name: "Product Design", proficiency: "expert" },
    { id: "skill-2", name: "Figma", proficiency: "expert" },
    { id: "skill-3", name: "Webflow", proficiency: "advanced" },
    { id: "skill-4", name: "UX Research", proficiency: "intermediate" },
];

const mockServices = [
    { id: "service-1", title: "I will design a polished landing page in Figma", category: "Design", price: 450, currency: "USD", deliveryDays: 5, rating: 4.9, reviews: 38, seller: "Maya Chen", initials: "MC", color: "bg-rose-100 text-rose-700", tags: ["Figma", "UI/UX", "Landing page"] },
    { id: "service-2", title: "I will build your responsive Webflow website", category: "Development", price: 800, currency: "USD", deliveryDays: 7, rating: 5.0, reviews: 24, seller: "Alex Morgan", initials: "AM", color: "bg-teal-100 text-teal-700", tags: ["Webflow", "Responsive", "CMS"] },
    { id: "service-3", title: "I will craft SEO content that earns attention", category: "Writing", price: 180, currency: "USD", deliveryDays: 3, rating: 4.8, reviews: 51, seller: "Aisha Patel", initials: "AP", color: "bg-amber-100 text-amber-700", tags: ["SEO", "Copywriting", "Content"] },
    { id: "service-4", title: "I will develop a custom React dashboard", category: "Development", price: 1200, currency: "USD", deliveryDays: 10, rating: 4.9, reviews: 19, seller: "Sam Rivera", initials: "SR", color: "bg-blue-100 text-blue-700", tags: ["React", "Dashboard", "Frontend"] },
];

export async function getMySkills() {
    const result = await request("/skills/my", {}, mockSkills);
    return Array.isArray(result) ? result : result.skills ?? mockSkills;
}

export async function searchSkills(query = "") {
    const all = [
        "Product Design", "Figma", "Webflow", "UX Research", "React",
        "Node.js", "TypeScript", "SEO", "Copywriting", "Brand Strategy",
        "Illustration", "Motion Design", "Data Analysis", "Project Management",
    ];
    const result = await request(`/skills?q=${encodeURIComponent(query)}`, {}, all);
    const list = Array.isArray(result) ? result : result.skills ?? all;
    return list.map((skill) => typeof skill === "string" ? skill : skill.name);
}

export async function addSkill(skill) {
    try {
        return await request("/skills/my", { method: "POST", body: JSON.stringify(skill) });
    } catch (error) {
        if (error.status) throw error;
        return { ...skill, id: `mock-${Date.now()}`, mock: true };
    }
}

export async function removeSkill(skillId) {
    try {
        return await request(`/skills/my/${encodeURIComponent(skillId)}`, { method: "DELETE" });
    } catch (error) {
        if (error.status) throw error;
        return { success: true, mock: true };
    }
}

export async function getServicePackages() {
    const result = await request("/services", {}, mockServices);
    return Array.isArray(result) ? result : result.services ?? mockServices;
}

export async function createServicePackage(service) {
    try {
        return await request("/services", {
            method: "POST",
            body: JSON.stringify(service),
        });
    } catch (error) {
        if (error.status) throw error;
        return { ...service, id: `mock-${Date.now()}`, mock: true };
    }
}