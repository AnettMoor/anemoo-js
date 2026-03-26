'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { api } from '@/services';
import type { Login, Register, JwtResponse, RefreshTokenModel } from '@/types';

// Helper to check if token is expired
function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return true;
    const part = parts[1];
    if (!part) return true;
    const payload = JSON.parse(atob(part));
    // exp is in seconds, Date.now() is in milliseconds
    return payload.exp * 1000 < Date.now();
  } catch {
    return true; // If we can't parse, consider it expired
  }
}

/**
 * Translate technical API error messages into user-friendly messages
 */
export function translateErrorMessage(error: string | null): string {
  if (!error) return '';
  
  // Handle array format from API: ["message"]
  try {
    const parsed = JSON.parse(error);
    if (Array.isArray(parsed) && parsed.length > 0) {
      error = parsed[0];
    }
  } catch {
    // Not JSON, use as-is
  }
  
  // Map technical messages to user-friendly ones
  const errorMap: Record<string, string> = {
    'User/Password problem!': 'Invalid email or password. Please check your credentials and try again.',
    'User not found': 'No account found with this email address.',
    'Invalid credentials': 'The email or password you entered is incorrect.',
    'Account disabled': 'This account has been disabled. Please contact support.',
    'Account locked': 'Your account has been locked due to too many failed attempts. Please try again later.',
    'Email already exists': 'An account with this email already exists.',
    'Password too short': 'Password must be at least 8 characters long.',
    'Invalid email format': 'Please enter a valid email address.',
  };
  
  // Check for partial matches
  if (!error) return 'Something went wrong. Please try again or contact support if the problem persists.';
  for (const [key, friendly] of Object.entries(errorMap)) {
    if (error.toLowerCase().includes(key.toLowerCase())) {
      return friendly;
    }
  }
  
  // Default fallback - still user-friendly but generic
  return 'Something went wrong. Please try again or contact support if the problem persists.';
}

interface AuthContextType {
  user: JwtResponse | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  firstName: string;
  lastName: string;
  email: string;
  login: (credentials: Login) => Promise<boolean>;
  register: (data: Register) => Promise<boolean>;
  logout: () => void;
  restoreSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<JwtResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = user?.token ? !isTokenExpired(user.token) : false;
  const firstName = user?.firstName ?? '';
  const lastName = user?.lastName ?? '';
  const email = user?.email ?? '';

  const refreshToken = useCallback(async (): Promise<boolean> => {
    const jwt = localStorage.getItem('jwt_token');
    const refreshTokenValue = localStorage.getItem('refresh_token');
    
    if (!jwt || !refreshTokenValue) {
      return false;
    }
    
    try {
      const model: RefreshTokenModel = {
        jwt,
        refreshToken: refreshTokenValue,
      };
      
      const response = await api.refreshToken(model);
      setUser(response);
      
      localStorage.setItem('jwt_token', response.token);
      localStorage.setItem('refresh_token', response.refreshToken);
      
      return true;
    } catch (e) {
      logout();
      return false;
    }
  }, []);

  const login = async (credentials: Login): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.login(credentials);
      setUser(response);
      
      // Store JWT and refresh tokens in localStorage
      localStorage.setItem('jwt_token', response.token);
      localStorage.setItem('refresh_token', response.refreshToken);
      localStorage.setItem('firstName', response.firstName);
      localStorage.setItem('lastName', response.lastName);
      localStorage.setItem('email', credentials.email);
      
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: Register): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      await api.register(data);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Registration failed');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('firstName');
    localStorage.removeItem('lastName');
    localStorage.removeItem('email');
  };

  const restoreSession = () => {
    const token = localStorage.getItem('jwt_token');
    const refreshTokenValue = localStorage.getItem('refresh_token');
    
    if (token && refreshTokenValue) {
      if (!isTokenExpired(token)) {
        setUser({
          token,
          refreshToken: refreshTokenValue,
          firstName: localStorage.getItem('firstName') || '',
          lastName: localStorage.getItem('lastName') || '',
          email: localStorage.getItem('email') || '',
        });
      } else {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('refresh_token');
      }
    }
  };

  // Initialize API service with refresh token callback
  useEffect(() => {
    api.setRefreshTokenCallback(refreshToken);
  }, [refreshToken]);

  // Restore session on mount
  useEffect(() => {
    restoreSession();
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      error,
      isAuthenticated,
      firstName,
      lastName,
      email,
      login,
      register,
      logout,
      restoreSession,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
