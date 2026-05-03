import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('fittime_token'));
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('fittime_user');
    return u ? JSON.parse(u) : null;
  });

  const login = (tokenValue, userData) => {
    localStorage.setItem('fittime_token', tokenValue);
    localStorage.setItem('fittime_user', JSON.stringify(userData));
    setToken(tokenValue);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('fittime_token');
    localStorage.removeItem('fittime_user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updates) => {
    const updated = { ...user, ...updates };
    localStorage.setItem('fittime_user', JSON.stringify(updated));
    setUser(updated);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
