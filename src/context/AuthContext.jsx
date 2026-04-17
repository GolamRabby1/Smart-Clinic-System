// src/context/AuthContext.jsx
// No changes needed here
import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore user from token on refresh
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUser({ id: decoded.id, role: decoded.role });
      } catch (err) {
        console.error('Invalid token:', err);
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await axios.post(
      'http://localhost:5000/api/auth/login',
      { email, password }
    );

    const token = res.data.token;
    localStorage.setItem('token', token);

    const decoded = jwtDecode(token);
    const userData = { id: decoded.id, role: decoded.role };

    setUser(userData);
    return userData; // ✅ IMPORTANT
  };

  const register = async (data) => {
    const res = await axios.post(
      'http://localhost:5000/api/auth/register',
      data
    );

    const token = res.data.token;
    localStorage.setItem('token', token);

    const decoded = jwtDecode(token);
    const userData = { id: decoded.id, role: decoded.role };

    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        loading,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};