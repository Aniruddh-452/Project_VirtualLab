// client/src/api.js
import axios from "axios";

// Security: keep session token strictly in memory (never in localStorage/sessionStorage)
// so every page refresh always requires a fresh login.
const LEGACY_TOKEN_KEY = "cvlab_token";
let memoryToken = null;

try {
  localStorage.removeItem(LEGACY_TOKEN_KEY);
  sessionStorage.removeItem(LEGACY_TOKEN_KEY);
} catch {}

const api = axios.create({
  baseURL: "/api",
  timeout: 20000,
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use((config) => {
  if (memoryToken) config.headers.Authorization = `Bearer ${memoryToken}`;
  return config;
});

export function setToken(token) {
  memoryToken = token || null;
}

export function getToken() {
  return memoryToken;
}

export function revokeSessionOnUnload() {
  if (!memoryToken) return;
  try {
    fetch("/api/auth/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${memoryToken}` },
      keepalive: true
    }).catch(() => {});
  } catch {}
}

export const API = {
  health: () => api.get("/health").then((r) => r.data),
  meta: () => api.get("/meta").then((r) => r.data),
  getFaqs: (category = "all") => api.get("/faq", { params: { category } }).then((r) => r.data),
  askFaq: (question) => api.post("/faq/ask", { question }).then((r) => r.data),
  me: () => api.get("/auth/me").then((r) => r.data),
  register: (role, payload) => api.post(`/auth/${role}/register`, payload).then((r) => r.data),
  login: (role, payload) => api.post(`/auth/${role}/login`, payload).then((r) => r.data),
  logout: () => api.post("/auth/logout").then((r) => r.data),

  getLabs: (degree, semester) => api.get("/labs", { params: { degree, semester } }).then((r) => r.data.labs),
  getLabPrograms: (labId) => api.get(`/labs/${labId}/programs`).then((r) => r.data),
  runCode: (payload) => api.post("/run", payload).then((r) => r.data),
  runStart: (payload) => api.post("/run/start", payload).then((r) => r.data),
  runPoll: (sessionId, out = 0, err = 0) => api.get(`/run/poll/${sessionId}`, { params: { out, err } }).then((r) => r.data),
  runInput: (sessionId, text, eof = false) => api.post(`/run/input/${sessionId}`, { text, eof }).then((r) => r.data),
  runKill: (sessionId) => api.post(`/run/kill/${sessionId}`).then((r) => r.data),

  saveFile: (payload) => api.post("/student/files", payload).then((r) => r.data),
  deleteFile: (id) => api.delete(`/student/files/${id}`).then((r) => r.data),
  submitRecord: (payload) => api.post("/student/submissions", payload).then((r) => r.data),
  getMySubmissions: () => api.get("/student/submissions").then((r) => r.data.submissions),
  getQuiz: (labId) => api.get(`/labs/${labId}/quiz`).then((r) => r.data),
  submitQuiz: (labId, answers) => api.post("/student/quiz/submit", { labId, answers }).then((r) => r.data),
  getMyQuizzes: () => api.get("/student/quizzes").then((r) => r.data.quizzes),

  getStaffSubmissions: (params) => api.get("/staff/submissions", { params }).then((r) => r.data.submissions),
  getStaffQuizzes: () => api.get("/staff/quizzes").then((r) => r.data.quizzes),
  gradeSubmission: (id, payload) => api.put(`/staff/submissions/${id}/grade`, payload).then((r) => r.data),

  getAdminOverview: () => api.get("/admin/overview").then((r) => r.data),
  deleteUser: (role, id) => api.delete(`/admin/users/${role}/${id}`).then((r) => r.data)
};

export default api;
