const BASE = '/api';

function getToken() {
  return localStorage.getItem('dashboard_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('dashboard_token');
    window.location.reload();
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || res.statusText);
  }

  return res.json();
}

export const api = {
  login: (secret) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ secret }) }),

  getSnapshot: () => request('/metrics/snapshot'),
  getHistory: (windowSec, stepSec) =>
    request(`/metrics/history?window=${windowSec}&step=${stepSec}`),
  getDisk: () => request('/metrics/disk'),
  getSmart: () => request('/metrics/smart'),
  getNetwork: () => request('/metrics/network'),
  getContainers: () => request('/docker/containers'),
  getServices: () => request('/services'),
  getProcesses: () => request('/processes'),
  getSecurityEvents: () => request('/security/events'),
};
