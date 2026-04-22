import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [storedToken, storedUser] = await AsyncStorage.multiGet([
          'fittime_token',
          'fittime_user',
        ]);
        if (storedToken[1] && storedUser[1]) {
          setToken(storedToken[1]);
          setUser(JSON.parse(storedUser[1]));
        }
      } catch (err) {
        console.error('Auth load error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (tokenValue, userData) => {
    await AsyncStorage.multiSet([
      ['fittime_token', tokenValue],
      ['fittime_user', JSON.stringify(userData)],
    ]);
    setToken(tokenValue);
    setUser(userData);
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['fittime_token', 'fittime_user']);
    setToken(null);
    setUser(null);
  };

  const updateUser = async (updates) => {
    const updatedUser = { ...user, ...updates };
    await AsyncStorage.setItem('fittime_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
