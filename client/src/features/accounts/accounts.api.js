// FILE: client/src/features/accounts/accounts.api.js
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

export async function loginAccount(credentials) {
    try {
        return await request("/auth/login", {
            method: "POST",
            body: JSON.stringify(credentials),
        });
    } catch (error) {
        if (error.status) throw error;
        return {
            token: "demo-freelancer-token",
            user: {
                userId: "demo-freelancer",
                email: credentials.email,
                role: credentials.role || "freelancer",
                displayName: credentials.email?.split("@")[0] || "Demo Member",
            },
            mock: true,
        };
    }
}

export async function registerAccount(account) {
    try {
        return await request("/auth/register", {
            method: "POST",
            body: JSON.stringify(account),
        });
    } catch (error) {
        if (error.status) throw error;
        return {
            token: `demo-${account.role || "freelancer"}-token`,
            user: {
                userId: `demo-${account.role || "freelancer"}`,
                email: account.email,
                role: account.role || "freelancer",
                displayName: account.displayName || account.name || "Demo Member",
            },
            mock: true,
        };
    }
}

export async function getMyProfile() {
    return request("/accounts/profile", {}, {
        userId: "demo-freelancer",
        displayName: "Alex Morgan",
        headline: "Product designer & no-code developer",
        bio: "I help ambitious teams turn complex ideas into polished digital experiences.",
        location: "Colombo, Sri Lanka",
        hourlyRate: 65,
        experienceYears: 7,
        portfolioUrl: "https://example.com/portfolio",
        availability: "available",
        skills: ["Product Design", "Figma", "Webflow", "UX Research"],
        averageRating: 4.9,
        completedProjects: 28,
    });
}

export async function updateMyProfile(profile) {
    try {
        return await request("/accounts/profile", {
            method: "PUT",
            body: JSON.stringify(profile),
        });
    } catch (error) {
        if (error.status) throw error;
        return { ...profile, mock: true };
    }
}

export async function getFreelancerProfile(userId) {
    return request(`/accounts/freelancers/${encodeURIComponent(userId)}`, {}, {
        userId,
        displayName: "Alex Morgan",
        headline: "Product designer & no-code developer",
        bio: "I help ambitious teams turn complex ideas into polished digital experiences.",
        location: "Colombo, Sri Lanka",
        hourlyRate: 65,
        experienceYears: 7,
        portfolioUrl: "https://example.com/portfolio",
        availability: "available",
        skills: ["Product Design", "Figma", "Webflow", "UX Research"],
        averageRating: 4.9,
        completedProjects: 28,
    });
}

export async function getClientProfile(userId) {
    return request(`/accounts/clients/${encodeURIComponent(userId)}`, {}, {
        userId,
        displayName: "Jordan Lee",
        companyName: "Northstar Studio",
        bio: "We partner with independent experts to build thoughtful digital products.",
        location: "New York, United States",
        website: "https://example.com",
        completedProjects: 12,
        averageRating: 4.8,
    });
}