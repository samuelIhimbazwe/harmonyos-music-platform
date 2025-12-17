import { apiClient } from './client.js';

export const analyticsApi = {
  get() {
    return apiClient.request('/analytics');
  }
};

export const tracksApi = {
  list() {
    return apiClient.request('/tracks');
  },
  create(payload) {
    return apiClient.request('/tracks', { method: 'POST', body: payload });
  }
};

export const releasesApi = {
  list() {
    return apiClient.request('/releases');
  }
};

export const collaboratorsApi = {
  list() {
    return apiClient.request('/collaborators');
  },
  invite(payload) {
    return apiClient.request('/collaborators', { method: 'POST', body: payload });
  }
};

export const notificationsApi = {
  list() {
    return apiClient.request('/notifications');
  },
  markRead(id) {
    return apiClient.request(`/notifications/${id}/read`, { method: 'PATCH' });
  }
};

