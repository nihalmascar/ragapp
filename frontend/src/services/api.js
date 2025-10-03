import axios from "axios";

const BASE_URL = "http://localhost:8000";

// Sessions API
export const sessionsAPI = {
  checkEmpty: (deptId) => 
    axios.get(`${BASE_URL}/sessions/check-empty?dept_id=${deptId}`),
  
  list: (deptId) => 
    axios.get(`${BASE_URL}/sessions?dept_id=${deptId}`),
  
  create: (deptId, title) => {
    const formData = new FormData();
    formData.append("dept_id", deptId);
    formData.append("title", title);
    return axios.post(`${BASE_URL}/sessions`, formData);
  },
  
  getMessages: (sessionId) => 
    axios.get(`${BASE_URL}/sessions/${sessionId}/messages`),
};

// Documents API
export const documentsAPI = {
  list: (deptId) => 
    axios.get(`${BASE_URL}/files?dept_id=${deptId}`),
  
  get: (fileId) => 
    axios.get(`${BASE_URL}/files/${fileId}`),
  
  upload: (file, deptId, fileHeading, startDate, endDate) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("dept_id", deptId);
    formData.append("file_heading", fileHeading);
    formData.append("start_date", startDate);
    formData.append("end_date", endDate);
    return axios.post(`${BASE_URL}/upload`, formData);
  },
  
  update: (fileId, data) => {
    const formData = new URLSearchParams();
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });
    return axios.put(`${BASE_URL}/files/${fileId}`, formData);
  },
  
  delete: (fileId) => 
    axios.delete(`${BASE_URL}/files/${fileId}`),
};

// Users API
export const usersAPI = {
  list: () => 
    axios.get(`${BASE_URL}/users`),
  
  create: (username, email, password, departmentId, isAdmin) => {
    const formData = new FormData();
    formData.append("username", username);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("department_id", departmentId);
    formData.append("is_admin", isAdmin);
    return axios.post(`${BASE_URL}/users`, formData);
  },
  
  update: (userId, data) => {
    const formData = new URLSearchParams();
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });
    return axios.put(`${BASE_URL}/users/${userId}`, formData);
  },
  
  delete: (userId) => 
    axios.delete(`${BASE_URL}/users/${userId}`),
};

// Chat API
export const chatAPI = {
  send: (query, deptId, sessionId, userId) => {
    const formData = new FormData();
    formData.append("query", query);
    formData.append("dept_id", deptId);
    formData.append("session_id", sessionId);
    formData.append("user_id", userId);
    return axios.post(`${BASE_URL}/chat`, formData);
  },
};

export const getUploadUrl = (filename) => 
  `${BASE_URL}/uploads/${encodeURIComponent(filename)}`;