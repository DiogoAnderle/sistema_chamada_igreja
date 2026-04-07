import axios from "axios";

const API = "http://192.168.0.124:3000";

const api = axios.create({
  baseURL: API
});

// 🔥 INTERCEPTOR (AUTOMÁTICO)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = token;
  }

  return config;
});

export default api;