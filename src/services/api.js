import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  // REMOVED THE LINE: headers: { 'Content-Type': 'application/json' }
  // This line was breaking file uploads because it forces every request to be JSON, 
  // even when sending FormData (Multipart).
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers['x-auth-token'] = token;
  return config;
});

export default api;