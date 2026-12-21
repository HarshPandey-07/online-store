import { apiClient } from './apiClient';

export const handleLogout = async (logout, navigate) => {
  await apiClient('/api/auth/logout', {
    method: 'POST',
  });
  logout();
  navigate('/');
};
