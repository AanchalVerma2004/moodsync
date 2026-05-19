import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const signup = (data) => api.post("/signup", data);
export const login = (data) => api.post("/login", data);
export const getMe = () => api.get("/me");
export const updateMe = (data) => api.put("/me", data);
export const getUserByUsername = (username) => api.get(`/user/${username}`);
export const followUser = (userId) => api.post(`/follow/${userId}`);

// Moods
export const postMood = (data) => api.post("/mood", data);
export const getFeed = () => api.get("/feed");
export const getMyMoods = () => api.get("/my-moods");
export const likeMood = (id) => api.post(`/like/${id}`);
export const commentMood = (id, text) => api.post(`/comment/${id}?text=${encodeURIComponent(text)}`);
export const deleteMood = (id) => api.delete(`/mood/${id}`);
export const getAiSuggestion = (mood) => api.post("/mood/ai-only", { mood });

export default api;

// Mood Match
export const findMoodMatch = (mood) => api.post("/match/find", { mood });
export const getMoodMatchPeople = (mood) => api.get(`/match/people/${mood}`);
export const sendMatchMessage = (session_id, text) => api.post("/match/message", { session_id, text });
export const getMatchSession = (session_id) => api.get(`/match/session/${session_id}`);
export const leaveMatchSession = (session_id) => api.delete(`/match/session/${session_id}/leave`);

// Safe Space
export const getSafeSpaceToolkit = () => api.get("/safe-space/toolkit");
export const getProblems = () => api.get("/safe-space/problems");
export const createProblem = (data) => api.post("/safe-space/problems", data);
export const supportProblem = (id) => api.post(`/safe-space/problems/${id}/support`);
export const replyProblem = (id, text) => api.post(`/safe-space/problems/${id}/reply`, { text });
export const deleteProblem = (id) => api.delete(`/safe-space/problems/${id}`);
