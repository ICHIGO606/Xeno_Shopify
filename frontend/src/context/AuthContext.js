import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    token: localStorage.getItem('token'),
    isAuthenticated: null,
    user: JSON.parse(localStorage.getItem('user')) || null,
    loading: true
  });

  // Set axios default headers with token
  useEffect(() => {
    if (auth.token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${auth.token}`;
      axios.defaults.headers.common['x-auth-token'] = auth.token;
      loadUser();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      delete axios.defaults.headers.common['x-auth-token'];
      setAuth({
        ...auth,
        isAuthenticated: false,
        loading: false
      });
    }
  }, [auth.token]);

  // Load user data
  const loadUser = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/auth/me', { 
        withCredentials: true,
        headers: {
          'Authorization': `Bearer ${auth.token}`
        }
      });
      
      setAuth({
        ...auth,
        isAuthenticated: true,
        user: res.data,
        loading: false
      });
    } catch (err) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      setAuth({
        ...auth,
        token: null,
        isAuthenticated: false,
        user: null,
        loading: false
      });
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    setAuth({
      ...auth,
      token: null,
      isAuthenticated: false,
      user: null
    });
  };

  return (
    <AuthContext.Provider
      value={{
        auth,
        setAuth,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};