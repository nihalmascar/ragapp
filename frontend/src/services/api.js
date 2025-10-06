import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

// Sessions API - updated to include user_id
export const sessionsAPI = {
  list: (deptId, userId) => axios.get(`${API_BASE_URL}/sessions`, { params: { dept_id: deptId, user_id: userId } }),
  create: (deptId, userId, title) => {
    const formData = new FormData();
    formData.append('dept_id', deptId);
    formData.append('user_id', userId);
    formData.append('title', title);
    return axios.post(`${API_BASE_URL}/sessions`, formData);
  },
  getMessages: (sessionId) => axios.get(`${API_BASE_URL}/sessions/${sessionId}/messages`),
  updateTitle: (sessionId, title) => {
    const formData = new FormData();
    formData.append('title', title);
    return axios.put(`${API_BASE_URL}/sessions/${sessionId}`, formData);
  },
  checkEmpty: (deptId, userId) => axios.get(`${API_BASE_URL}/sessions/check-empty`, { params: { dept_id: deptId, user_id: userId } }),
};

// Chat API
export const chatAPI = {
  send: (query, deptId, sessionId, userId) => {
    const formData = new FormData();
    formData.append('query', query);
    formData.append('dept_id', deptId);
    formData.append('session_id', sessionId);
    formData.append('user_id', userId);
    return axios.post(`${API_BASE_URL}/chat`, formData);
  },
};

// Documents API
export const documentsAPI = {
  list: (deptId) => axios.get(`${API_BASE_URL}/files`, { params: { dept_id: deptId } }),
// In api.js - documentsAPI.upload
  upload: (file, deptId, heading, startDate, endDate, userId) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('dept_id', deptId);
    formData.append('file_heading', heading);
    formData.append('start_date', startDate);
    formData.append('end_date', endDate);
    formData.append('user_id', userId);  // ADD THIS
    return axios.post(`${API_BASE_URL}/upload`, formData);
  },
  get: (fileId) => axios.get(`${API_BASE_URL}/files/${fileId}`),
  update: (fileId, updates) => {
    const formData = new FormData();
    Object.keys(updates).forEach(key => {
      if (updates[key] !== null && updates[key] !== undefined) {
        formData.append(key, updates[key]);
      }
    });
    return axios.put(`${API_BASE_URL}/files/${fileId}`, formData);
  },
  delete: (fileId) => axios.delete(`${API_BASE_URL}/files/${fileId}`),
};

// Users API - updated with toggle status
export const usersAPI = {
  list: () => axios.get(`${API_BASE_URL}/users`),
  create: (username, email, password, deptId, isAdmin) => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('department_id', deptId);
    formData.append('is_admin', isAdmin);
    return axios.post(`${API_BASE_URL}/users`, formData);
  },
  update: (userId, updates) => {
    const formData = new FormData();
    Object.keys(updates).forEach(key => {
      if (updates[key] !== null && updates[key] !== undefined) {
        formData.append(key, updates[key]);
      }
    });
    return axios.put(`${API_BASE_URL}/users/${userId}`, formData);
  },
  delete: (userId) => axios.delete(`${API_BASE_URL}/users/${userId}`),
  toggleStatus: (userId) => axios.patch(`${API_BASE_URL}/users/${userId}/toggle-status`),
};

// Auth API
export const authAPI = {
  login: (email, password) => {
    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);
    return axios.post(`${API_BASE_URL}/auth/login`, formData);
  },
  signup: (username, email, password) => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('email', email);
    formData.append('password', password);
    return axios.post(`${API_BASE_URL}/auth/signup`, formData);
  },
};

// Departments API
export const departmentsAPI = {
  list: () => axios.get(`${API_BASE_URL}/departments`),
};

// Helper function to get upload URL
export const getUploadUrl = (filename) => `${API_BASE_URL}/uploads/${filename}`;