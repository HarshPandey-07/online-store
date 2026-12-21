// import { API_URL } from './config.js';

// export const apiClient = async (url, options = {}) => {
export const apiClient = async (apiUrl, options = {}) => {
  // Supports both relative API paths and absolute URLs
  // const apiUrl = /^https?:\/\//i.test(url)
  //   ? url
  //   : `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;

  const response = await fetch(apiUrl, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
    credentials: 'include',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || `API Error: ${response.statusText}`);
  }

  return response.json();
};
