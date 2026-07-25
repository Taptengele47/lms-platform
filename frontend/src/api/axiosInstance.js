import axios from 'axios';

const api = axios.create({
  // In dev, Vite's proxy forwards '/api' to localhost:5000, so a relative
  // path works. In production the frontend and backend are on different
  // domains (e.g. two separate Render services), so VITE_API_URL must be
  // set at build time to the backend's full URL, e.g.
  // https://lms-backend.onrender.com/api/v1
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true, // send the httpOnly refresh-token cookie
});

let accessToken = null;
// Once a refresh attempt fails, there's no valid session until the next
// login - so don't let every other failed request each try (and fail) their
// own refresh call in the meantime. Reset whenever we get a real token.
let refreshFailed = false;

export const setAccessToken = (token) => {
  accessToken = token;
  if (token) refreshFailed = false;
};

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// On a 401, try refreshing the access token once, then retry the original request.
// If refresh also fails, the caller (AuthContext) is responsible for logging the user out.
let refreshPromise = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry && !original.url?.includes('/auth/refresh')) {
      if (refreshFailed) {
        // We already know there's no valid session right now - fail fast
        // instead of hammering the backend with another doomed refresh call.
        return Promise.reject(error);
      }

      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = api.post('/auth/refresh').finally(() => {
            refreshPromise = null;
          });
        }
        const { data } = await refreshPromise;
        setAccessToken(data.data.accessToken);
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(original);
      } catch (refreshError) {
        refreshFailed = true;
        setAccessToken(null);
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;