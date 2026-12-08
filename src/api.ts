export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "farmer" | "company" | "admin";
};

const API_BASE = import.meta.env.VITE_API_URL || "";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("agriconnect-token");
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const payload = await response.json().catch(() => ({ message: "Request failed" }));
  if (!response.ok) throw new Error(payload.message || "Request failed");
  return payload as T;
}

export function registerUser(input: { name: string; email: string; password: string; phone: string; role: AuthUser["role"] }) {
  return request<{ token: string; user: AuthUser }>("/api/auth/register", { method: "POST", body: JSON.stringify(input) });
}

export function loginUser(input: { email: string; password: string }) {
  return request<{ token: string; user: AuthUser }>("/api/auth/login", { method: "POST", body: JSON.stringify(input) });
}

export function fetchListings(filters: { crop?: string; district?: string } = {}) {
  const params = new URLSearchParams();
  if (filters.crop) params.set("crop", filters.crop);
  if (filters.district) params.set("district", filters.district);
  return request<Array<Record<string, unknown>>>(`/api/listings${params.size ? `?${params}` : ""}`);
}

export function createListing(input: Record<string, unknown>) {
  return request<Record<string, unknown>>("/api/listings", { method: "POST", body: JSON.stringify(input) });
}

export function createLoanEnquiry(input: Record<string, unknown>) {
  return request<Record<string, unknown>>("/api/loan-enquiries", { method: "POST", body: JSON.stringify(input) });
}

export function predictCrop(input: { crop: string; district: string; period: string }) {
  return request<{
    crop: string;
    district: string;
    period: string;
    currentPrice: number;
    predictedPrice: number;
    changePercent: string;
    range: number[];
    source: string;
    timestamp: string;
  }>("/api/predict", { method: "POST", body: JSON.stringify(input) });
}
