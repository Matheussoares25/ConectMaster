import { useState, useEffect } from 'react';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || sessionStorage.getItem('token') || null);
  const [views, setViews] = useState(JSON.parse(localStorage.getItem('views') || '[]'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {}
    }
    setLoading(false);
  }, []);

  const login = (tokenValue, userData) => {
    localStorage.setItem('token', tokenValue);
    sessionStorage.setItem('token', tokenValue);
    localStorage.setItem('user', JSON.stringify(userData));
    sessionStorage.setItem('user', JSON.stringify(userData));
    setToken(tokenValue);
    setUser(userData);
    if (userData.views) {
      localStorage.setItem('views', JSON.stringify(userData.views));
      setViews(userData.views);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('user');
    localStorage.removeItem('views');
    setToken(null);
    setUser(null);
    setViews([]);
    window.location.href = '/';
  };

  const hasPermission = (permission) => {
    if (!views) return false;
    return views.includes(permission) || views.includes(`visual.${permission}`);
  };

  const isMaster = user && (user.perfil === 'Administrador' || user.ehMaster === true);

  return {
    user,
    token,
    loading,
    views,
    login,
    logout,
    hasPermission,
    isMaster,
  };
}

export default useAuth;
