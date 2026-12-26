import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Leads
export const getLeads = (params = {}) => API.get('/leads', { params });
export const addLead = (data) => API.post('/leads', data);
export const uploadCsv = (formData) =>
  API.post('/leads/upload-csv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const validateLeads = () => API.post('/leads/validate');

// AI Classification
export const classifyLeads = () => API.post('/ai/classify');
export const discoverLeads = (data) => API.post('/discover/search', data);


// Email Outreach & History
export const sendEmails = (formData) =>
  API.post('/emails/send', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const getEmailHistory = () => API.get('/emails/history');

export default API;
