/**
 * API Service for PashuPechan Backend
 * Handles all communication with the backend API
 */

function resolveBaseURL() {
  const envVal = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || '';
  let base = envVal && String(envVal).trim();

  if (!base) {
    base = 'http://localhost:5000/api';
  }

  // If it's relative, make it absolute using current origin
  if (!/^https?:\/\//i.test(base)) {
    const origin = (typeof window !== 'undefined' && window.location && window.location.origin) || '';
    if (base.startsWith('/')) {
      base = `${origin}${base}`;
    } else {
      base = `${origin}/${base}`;
    }
  }

  // Remove trailing slash
  base = base.replace(/\/$/, '');
  return base;
}

const API_BASE_URL = resolveBaseURL();

async function parseJSONSafe(response) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await response.text();
    return text ? { raw: text } : null;
  }
  try {
    return await response.json();
  } catch (e) {
    const text = await response.text();
    if (!text) return null;
    try { return JSON.parse(text); } catch (err) { throw new Error('Invalid JSON response'); }
  }
}

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = null;
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('pp_token');
      if (saved) this.token = saved;
    }
  }

  setToken(token) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        window.localStorage.setItem('pp_token', token);
      } else {
        window.localStorage.removeItem('pp_token');
      }
    }
  }

  getAuthHeaders() {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  /**
   * Make HTTP request with error handling
   */
  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders(),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await parseJSONSafe(response);

      if (!response.ok) {
        const msg = (data && (data.error || data.message)) || `HTTP ${response.status}`;
        throw new Error(msg);
      }

      return data ?? {};
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  /**
   * Auth
   */
  async register({ username, email, password }) {
    const data = await this.makeRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
    if (data?.token) this.setToken(data.token);
    return data;
  }

  async login({ email, password }) {
    const data = await this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data?.token) this.setToken(data.token);
    return data;
  }

  async me() {
    return this.makeRequest('/auth/me');
  }

  logout() {
    this.setToken(null);
  }

  /**
   * Upload image and get breed prediction
   */
  async predictBreed(imageFile) {
    const formData = new FormData();
    formData.append('file', imageFile);

    try {
      const response = await fetch(`${this.baseURL}/predict`, {
        method: 'POST',
        headers: {
          ...this.getAuthHeaders(),
        },
        body: formData,
      });

      const data = await parseJSONSafe(response);

      if (!response.ok) {
        const msg = (data && (data.error || data.message)) || `HTTP ${response.status}`;
        throw new Error(msg);
      }

      if (!data || !data.prediction) {
        throw new Error('Empty response from server');
      }

      return data;
    } catch (error) {
      console.error('Breed prediction failed:', error);
      throw error;
    }
  }

  /**
   * Chat
   */
  async sendChatMessage(message) {
    return this.makeRequest('/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  /**
   * History
   */
  async listHistory() {
    return this.makeRequest('/history/');
  }

  async deleteHistory(id) {
    return this.makeRequest(`/history/${id}`, { method: 'DELETE' });
  }

  /**
   * Settings
   */
  async getSettings() {
    return this.makeRequest('/settings/');
  }

  async updateProfile({ fullName, email }) {
    return this.makeRequest('/settings/profile', {
      method: 'PUT',
      body: JSON.stringify({ fullName, email }),
    });
  }

  async updatePreferences({ notifications, units }) {
    return this.makeRequest('/settings/preferences', {
      method: 'PUT',
      body: JSON.stringify({ notifications, units }),
    });
  }

  async deleteAccount() {
    return this.makeRequest('/settings/delete', { method: 'DELETE' });
  }

  /**
   * Misc
   */
  async getSupportedBreeds() {
    return this.makeRequest('/breeds');
  }

  async checkHealth() {
    return this.makeRequest('/health');
  }
}

// Create and export singleton instance
const apiService = new ApiService();
export default apiService;
