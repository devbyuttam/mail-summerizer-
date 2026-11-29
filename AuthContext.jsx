import React, { createContext, useContext, useState, useEffect } from 'react';
import { emailService } from '../services/api';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isGmailConnected, setIsGmailConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('nexmail_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('nexmail_user');
      }
    }
    setLoading(false);
  }, []);

  // Check Gmail connection status when user is logged in
  useEffect(() => {
    if (user) {
      emailService.fetchEmails()
        .then(({ data }) => setIsGmailConnected(!!data.isGmailConnected))
        .catch(() => {});
    }
  }, [user]);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      if (data.success) {
        setUser(data.user);
        localStorage.setItem('nexmail_user', JSON.stringify(data.user));
        return { success: true };
      }
      return { success: false, error: data.error || 'Login failed' };
    } catch (err) {
      const msg = err.response?.data?.error || 'Server error. Please try again.';
      return { success: false, error: msg };
    }
  };

  const signup = async (name, email, password) => {
    try {
      const { data } = await api.post('/auth/signup', { name, email, password });
      if (data.success) {
        setUser(data.user);
        localStorage.setItem('nexmail_user', JSON.stringify(data.user));
        return { success: true };
      }
      return { success: false, error: data.error || 'Signup failed' };
    } catch (err) {
      const msg = err.response?.data?.error || 'Server error. Please try again.';
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('nexmail_user');
  };

  return (
    <AuthContext.Provider value={{ user, isGmailConnected, setIsGmailConnected, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
