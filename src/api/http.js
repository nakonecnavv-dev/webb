import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const http = axios.create({
  baseURL,
  timeout: 8000,
  headers: { Accept: 'application/json' },
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = status
      ? `Server responded with status ${status}.`
      : 'Cannot reach the API. Is json-server running on port 3000?';
    const wrapped = new Error(message);
    wrapped.status = status;
    return Promise.reject(wrapped);
  },
);