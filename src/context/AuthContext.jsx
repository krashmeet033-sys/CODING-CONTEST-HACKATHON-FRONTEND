import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

const clearStoredAuth = () => {
  localStorage.removeItem('codearena_token');
  localStorage.removeItem('codearena_user');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('codearena_user') || localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('codearena_token') || localStorage.getItem('token') || null;
  });

  const [loading, setLoading] = useState(true);
  const [sessionNotice, setSessionNotice] = useState('');

  const logout = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  }, []);

  // Listen for 401 unauthorized events from Axios interceptor
  useEffect(() => {
    const handleUnauthorized = (event) => {
      clearStoredAuth();
      setToken(null);
      setUser(null);
      setSessionNotice(
        event?.detail?.message || 'Your session has expired. Please sign in again.'
      );
    };

    window.addEventListener('codearena:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('codearena:unauthorized', handleUnauthorized);
  }, []);

  // Validate and restore session on mount
  useEffect(() => {
    const restoreSession = async () => {
      const storedToken = localStorage.getItem('codearena_token') || localStorage.getItem('token');
      const storedUser = localStorage.getItem('codearena_user') || localStorage.getItem('user');

      if (!storedToken || !storedUser) {
        setToken(null);
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        setToken(storedToken);
        const parsed = JSON.parse(storedUser);
        setUser(parsed);

        const res = await axiosClient.get('/auth/me');
        if (res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem('codearena_user', JSON.stringify(res.data.user));
        }
      } catch (err) {
        console.warn('Session verification notice:', err.message || err);
        if (err.status === 401 || err.response?.status === 401) {
          clearStoredAuth();
          setToken(null);
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = (newToken, newUser) => {
    localStorage.setItem('codearena_token', newToken);
    localStorage.setItem('codearena_user', JSON.stringify(newUser));
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setSessionNotice('');
  };

  const updateUser = (updatedFields) => {
    const updated = { ...user, ...updatedFields };
    setUser(updated);
    localStorage.setItem('codearena_user', JSON.stringify(updated));
  };

  const clearSessionNotice = () => setSessionNotice('');

  const isAuthenticated = !!token && !!user;
  const isOrganizer = user?.role === 'organizer';
  const isStudent = user?.role === 'student';
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: user?.role || null,
        loading,
        sessionNotice,
        clearSessionNotice,
        isAuthenticated,
        isOrganizer,
        isStudent,
        isAdmin,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
