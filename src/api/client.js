import axios from "axios";

// Local dev uses the Vite proxy. On Vercel, set VITE_API_URL=https://<backend>.vercel.app/api
export const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sahulat_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      ["sahulat-token", "sahulat_token", "sahulat-user", "sahulat_user"].forEach((key) =>
        localStorage.removeItem(key)
      );
      window.location.reload();
    }
    return Promise.reject(err);
  }
);

export const errorMessage = (err) =>
  err.response?.data?.message || err.message || "Something went wrong";

export default api;