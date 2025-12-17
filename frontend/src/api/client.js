const API_BASE_URL = import.meta?.env?.VITE_API_BASE_URL || (typeof window !== 'undefined' && window.location.hostname === 'localhost' ? '/api' : 'http://localhost:4000');

const withAuth = () => {
  const token = localStorage.getItem('authToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const apiClient = {
  async request(path, { method = 'GET', body, headers = {} } = {}) {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
        ...withAuth()
      },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) {
      const msg = (await res.json().catch(() => ({})))?.error || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    return res.json();
  }
};

export const getBaseUrl = () => API_BASE_URL;

