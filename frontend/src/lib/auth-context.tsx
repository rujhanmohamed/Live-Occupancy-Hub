import React, { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';
import type { User, UserRole } from './mock-data';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('occutrack_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await axios.post('http://localhost:3000/api/auth/login', {
        email,
        password
      });

      const { token, user: userData } = response.data;
      
      // Store token and user
      localStorage.setItem('occutrack_token', token);
      localStorage.setItem('occutrack_user', JSON.stringify(userData));
      setUser(userData);
      
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('occutrack_user');
    localStorage.removeItem('occutrack_token');
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be within AuthProvider');
  return ctx;
}

export function getRoleRedirect(role: string): string {
  switch (role) {
    case 'ADMIN': return '/admin';
    case 'HR': return '/attendance';
    case 'USER': return '/my-attendance';
    default: return '/';
  }
}
