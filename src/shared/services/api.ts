import axios from 'axios';

// Detect subdomain for tenant resolution
export function getSubdomain(): string | null {
  const hostname = window.location.hostname;
  
  // Local development detection
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    const params = new URLSearchParams(window.location.search);
    const queryTenant = params.get('tenant');
    if (queryTenant) return queryTenant;
    
    const parts = hostname.split('.');
    if (parts.length > 1) {
      return parts[0];
    }
    return null;
  }
  
  // Production domain detection (amalbila.com)
  const baseDomain = 'amalbila.com';
  if (hostname.endsWith(baseDomain)) {
    const subdomain = hostname.replace(`.${baseDomain}`, '');
    if (subdomain !== hostname && subdomain !== 'www' && subdomain !== '') {
      return subdomain;
    }
  }
  return null;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add dynamic headers and auth tokens
api.interceptors.request.use((config) => {
  // Add X-Tenant header for local development / dynamic resolution
  const tenant = getSubdomain();
  if (tenant) {
    config.headers['X-Tenant'] = tenant;
    // For local dev, also append tenant to query params just in case
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      config.params = { ...config.params, tenant };
    }
  }
  
  // Add Auth token
  const token = localStorage.getItem('ab_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
