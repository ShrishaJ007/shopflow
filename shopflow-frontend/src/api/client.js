import axios from "axios";

export const BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";;

const client = axios.create({
  baseURL: BASE_URL,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("shopflow_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Any component that needs to react to a forced logout (401) can register
// a handler here. AuthContext wires this up on mount.
let onUnauthorized = null;
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("shopflow_token");
      if (onUnauthorized) onUnauthorized();
    }
    return Promise.reject(error);
  }
);

// Pulls a readable message out of the API's {"detail": "..."} error shape.
export function apiErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) {
    return detail.map((d) => d.msg || JSON.stringify(d)).join(", ");
  }
  if (error?.message === "Network Error") {
    return "Can't reach the server. Check that the ShopFlow API is running.";
  }
  return fallback;
}

export default client;
