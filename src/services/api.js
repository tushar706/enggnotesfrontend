// src/services/api.js
// Sabhi API calls yahan se hongi

const BASE_URL = 'http://localhost:8080/api'

// ── Token helpers ─────────────────────────────────────────────────────────────
export const getToken = () => localStorage.getItem('admin_token')
export const setToken = (t) => localStorage.setItem('admin_token', t)
export const removeToken = () => localStorage.removeItem('admin_token')
export const isLoggedIn = () => !!getToken()

// ── Base fetch helper ─────────────────────────────────────────────────────────
async function request(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Something went wrong')
  return data
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const api = {

  login: async (username, password) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    setToken(data.data.token)
    return data
  },

  logout: () => removeToken(),

  // ── Branches ───────────────────────────────────────────────────────────────
  getBranches: () => request('/branches'),

  createBranch: (name, icon, color, displayOrder = 0) =>
    request('/branches', {
      method: 'POST',
      body: JSON.stringify({ name, icon, color, displayOrder }),
    }),

  updateBranch: (id, name, icon, color) =>
    request(`/branches/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, icon, color }),
    }),

  deleteBranch: (id) =>
    request(`/branches/${id}`, { method: 'DELETE' }),

  // ── Chapters ───────────────────────────────────────────────────────────────
  createChapter: (name, branchId, displayOrder = 0) =>
    request('/chapters', {
      method: 'POST',
      body: JSON.stringify({ name, branchId, displayOrder }),
    }),

  updateChapter: (id, name, branchId) =>
    request(`/chapters/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, branchId }),
    }),

  deleteChapter: (id) =>
    request(`/chapters/${id}`, { method: 'DELETE' }),

  // ── Topics ─────────────────────────────────────────────────────────────────
  createTopic: (name, chapterId, displayOrder = 0) =>
    request('/topics', {
      method: 'POST',
      body: JSON.stringify({ name, chapterId, displayOrder }),
    }),

  updateTopic: (id, name, chapterId) =>
    request(`/topics/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, chapterId }),
    }),

  deleteTopic: (id) =>
    request(`/topics/${id}`, { method: 'DELETE' }),

  // ── Notes ──────────────────────────────────────────────────────────────────
  createNote: (title, content, topicId, images = [], displayOrder = 0) =>
    request('/notes', {
      method: 'POST',
      body: JSON.stringify({ title, content, topicId, displayOrder, images }),
    }),

  updateNote: (id, title, content, topicId, images = []) =>
    request(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ title, content, topicId, images }),
    }),

  deleteNote: (id) =>
    request(`/notes/${id}`, { method: 'DELETE' }),

  // ── Newsletter ─────────────────────────────────────────────────────────────
  subscribe: (email) =>
    request('/newsletter/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
}
