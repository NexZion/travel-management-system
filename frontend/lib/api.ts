import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export function extractApiError(err: unknown, fallback: string): string {
  const axiosErr = err as {
    response?: { data?: { message?: string | string[] } };
  };
  const msg = axiosErr?.response?.data?.message;
  return Array.isArray(msg) ? msg[0] : msg || fallback;
}

export default api;