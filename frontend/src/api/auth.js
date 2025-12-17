import { apiClient } from './client.js';

export const authApi = {
  async login(email, password) {
    const data = await apiClient.request('/auth/login', { method: 'POST', body: { email, password } });
    localStorage.setItem('authToken', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  },
  async signup(payload) {
    return apiClient.request('/auth/signup', { method: 'POST', body: payload });
  },
  async logout() {
    await apiClient.request('/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },
  async forgotPassword(email) {
    return apiClient.request('/auth/forgot-password', { method: 'POST', body: { email } });
  },
  async resetPassword(token, newPassword) {
    return apiClient.request('/auth/reset-password', { method: 'POST', body: { token, newPassword } });
  }
};

