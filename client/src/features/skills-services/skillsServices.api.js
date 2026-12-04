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
    let data;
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

function normalizeSkill(row) {
    if (typeof row === "string") return { id: row, name: row, proficiency: "intermediate" };
    return {
        id: row.SkillID ?? row.id,
        name: row.SkillName ?? row.name,
        category: row.CategoryName ?? row.category ?? "",
        proficiency: row.ProficiencyLevel ?? row.proficiency ?? "intermediate",
        yearsExperience: row.YearsExperience ?? row.yearsExperience ?? null,
    };
}

function normalizeService(row) {
    return {
        id: row.ServiceID ?? row.id,
        title: row.ServiceName ?? row.title,
        category: row.CategoryName ?? row.category ?? "AI Services",
        description: row.Description ?? row.description ?? "",
        price: Number(row.StartingPrice ?? row.price ?? 0),
        currency: row.CurrencyCode ?? row.currency ?? "USD",
        deliveryDays: row.deliveryDays ?? 7,
        rating: row.rating ?? 0,
        reviews: row.reviews ?? 0,
        seller: row.seller ?? "AI Freelancer",
        initials: row.initials ?? "AI",
        color: row.color ?? "bg-teal-100 text-teal-700",
        tags: row.tags ?? [],
    };
}

export async function getMySkills() {
    const result = await request("/my/skills", {}, mockSkills);
    const list = Array.isArray(result) ? result : result.skills ?? mockSkills;
    return list.map(normalizeSkill);
}

export async function searchSkills(query = "") {
    const result = await request("/skills", {}, mockSkills);
    const list = Array.isArray(result) ? result : result.skills ?? mockSkills;
    const q = query.trim().toLowerCase();
    return list
        .map((s) => (typeof s === "string" ? s : s.SkillName ?? s.name))
        .filter((name) => !q || name.toLowerCase().includes(q));
}

export async function addSkill(skill) {
    try {
        let skillId = skill.skillId ?? skill.id;
        if (!skillId && skill.name) {
            const catalog = await request("/skills");
            const found = (Array.isArray(catalog) ? catalog : []).find(
                (s) => s.SkillName?.toLowerCase() === skill.name.trim().toLowerCase(),
            );
            if (!found) throw new Error(`Skill "${skill.name}" is not in the AI skills catalog.`);
            skillId = found.SkillID;
        }
        await request("/my/skills", {
            method: "POST",
            body: JSON.stringify({
                skillId: Number(skillId),
                proficiencyLevel: skill.proficiencyLevel ?? skill.proficiency ?? "intermediate",
                yearsExperience: skill.yearsExperience ?? null,
            }),
        });
        return { id: skillId, name: skill.name, proficiency: skill.proficiency ?? "intermediate" };
    } catch (error) {
        if (error.status) throw error;
        return { ...skill, id: `mock-${Date.now()}`, mock: true };
    }
}

export async function removeSkill(skillId) {
    try {
        return await request(`/my/skills/${encodeURIComponent(skillId)}`, { method: "DELETE" });
    } catch (error) {
        if (error.status) throw error;
        return { success: true, mock: true };
    }
}

export async function getServicePackages() {
    const result = await request("/services", {}, mockServices);
    const list = Array.isArray(result) ? result : result.services ?? mockServices;
    return list.map(normalizeService);
}

export async function createServicePackage(service) {
    try {
        let serviceId = service.serviceId ?? service.id;
        if (!serviceId) {
            const catalog = await request("/services");
            const found = (Array.isArray(catalog) ? catalog : []).find(
                (s) => s.ServiceName?.toLowerCase() === String(service.title || "").trim().toLowerCase(),
            );
            if (!found) throw new Error("Choose an existing catalog service name to offer.");
            serviceId = found.ServiceID;
        }
        await request("/my/services", {
            method: "POST",
            body: JSON.stringify({
                serviceId: Number(serviceId),
                startingPrice: service.price != null ? Number(service.price) : null,
                currencyCode: service.currency || "USD",
            }),
        });
        return { ...service, id: serviceId };
    } catch (error) {
        if (error.status) throw error;
        return { ...service, id: `mock-${Date.now()}`, mock: true };
    }
}