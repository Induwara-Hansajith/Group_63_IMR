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
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  }).catch(() => null);

  if (!response) {
    if (fallback !== undefined) {
      return typeof fallback === "function" ? fallback() : fallback;
    }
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
    const error = new Error(
      data.message || data.error || `Request failed (${response.status}).`
    );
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
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    });
  } catch (error) {
    if (error.status) throw error;
    return {
      token: `demo-${credentials.role || "freelancer"}-token`,
      user: {
        userId: `demo-${credentials.role || "freelancer"}`,
        email: credentials.email,
        role: credentials.role || "freelancer",
        displayName: credentials.email?.split("@")[0] || "Demo Member",
      },
      mock: true,
    };
  }
}

export async function registerAccount(account) {
  const profile =
    account.role === "client"
      ? {
          contactName: account.profile?.contactName ?? account.contactName ?? account.displayName,
          organizationName:
            account.profile?.organizationName ??
            account.organizationName ??
            account.companyName ??
            null,
        }
      : {
          displayName: account.profile?.displayName ?? account.displayName,
        };

  try {
    return await request("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email: account.email,
        password: account.password,
        role: account.role,
        profile,
      }),
    });
  } catch (error) {
    if (error.status) throw error;
    return {
      token: `demo-${account.role || "freelancer"}-token`,
      user: {
        userId: `demo-${account.role || "freelancer"}`,
        email: account.email,
        role: account.role || "freelancer",
        displayName:
          profile.displayName || profile.contactName || account.email || "Demo Member",
      },
      mock: true,
    };
  }
}

export async function getCurrentAccount() {
  return request("/auth/me");
}

export async function getMyProfile() {
  return request(
    "/accounts/profile",
    {},
    {
      userId: "demo-freelancer",
      displayName: "Kasun Perera",
      biography: "AI engineer focused on RAG systems and FastAPI services.",
      bio: "AI engineer focused on RAG systems and FastAPI services.",
      hourlyRate: 45,
      currencyCode: "USD",
      experienceYears: 4.5,
      portfolioURL: "https://example.com/portfolio",
      portfolioUrl: "https://example.com/portfolio",
      availabilityStatus: "available",
      availability: "available",
      skills: ["PyTorch", "RAG Pipelines", "Docker & FastAPI"],
      averageRating: 4.9,
      completedProjects: 1,
    }
  );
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

export async function listFreelancers(filters = {}) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.availability) params.set("availability", filters.availability);
  const qs = params.toString();
  const data = await request(`/accounts/freelancers${qs ? `?${qs}` : ""}`, {}, { freelancers: [] });
  return Array.isArray(data) ? data : data.freelancers ?? [];
}

export async function getFreelancerProfile(userId) {
  return request(
    `/accounts/freelancers/${encodeURIComponent(userId)}`,
    {},
    {
      userId,
      displayName: "Kasun Perera",
      biography: "AI engineer focused on RAG systems and FastAPI services.",
      bio: "AI engineer focused on RAG systems and FastAPI services.",
      hourlyRate: 45,
      currencyCode: "USD",
      experienceYears: 4.5,
      portfolioURL: "https://example.com/portfolio",
      portfolioUrl: "https://example.com/portfolio",
      availabilityStatus: "available",
      availability: "available",
      skills: ["PyTorch", "RAG Pipelines", "Docker & FastAPI"],
      averageRating: 4.9,
      completedProjects: 1,
    }
  );
}

export async function getClientProfile(userId) {
  return request(
    `/accounts/clients/${encodeURIComponent(userId)}`,
    {},
    {
      userId,
      displayName: "Alex Client",
      contactName: "Alex Client",
      organizationName: "Nova AI Labs",
      companyName: "Nova AI Labs",
      websiteURL: "https://example.com",
      website: "https://example.com",
      completedProjects: 1,
      averageRating: 5.0,
    }
  );
}

export async function listManagedUsers(filters = {}) {
  const params = new URLSearchParams();
  if (filters.role) params.set("role", filters.role);
  if (filters.status) params.set("status", filters.status);
  const qs = params.toString();
  const data = await request(`/accounts/users${qs ? `?${qs}` : ""}`);
  return Array.isArray(data) ? data : data.users ?? [];
}

export async function createManagedUser(payload) {
  const data = await request("/accounts/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.user ?? data;
}

export async function updateManagedUserStatus(userId, status) {
  const data = await request(`/accounts/users/${encodeURIComponent(userId)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return data.user ?? data;
}