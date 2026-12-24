import axios from 'axios';

export const api = axios.create({ baseURL: `${import.meta.env.VITE_BACKEND_URL}/api` });

// Free hosting puts the server to sleep, so start waking it as soon as the site opens
api.get('/health').catch(() => {});

let onSessionEnd = () => {};
export const setSessionEndHandler = (handler) => { onSessionEnd = handler; };

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.token = token;
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  // The server no longer accepts this login, so stop pretending we are signed in
  if (error.response?.status === 401 && error.config.headers.token) {
    onSessionEnd(error.config.headers.token);
  }
  return Promise.reject(error);
});

export const errorMessage = (error) =>
  error.response?.data?.message || "Can't reach the server. It may be waking up, so try again in a minute.";
