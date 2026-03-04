import axios from "axios";

function resolveBaseURL() {
  // 1. Nếu có env → ưu tiên (dùng cho production thật)
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }

  // 2. Nếu FE chạy local (CRA default)
  if (window.location.hostname === "localhost") {
    return "http://localhost:8000/api";
  }

  // 3. Còn lại: ngrok / domain thật
  return `${window.location.origin}/api`;
}

export const apiClient = axios.create({
  baseURL: resolveBaseURL(),
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("ff_token");
  config.headers = config.headers || {};
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
