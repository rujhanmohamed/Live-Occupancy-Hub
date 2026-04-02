import React, { createContext, useContext, useState, useCallback } from 'react';
import type { User, UserRole } from './mock-data';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (employeeCode: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const demoAccounts: Record<string, { password: string; user: User }> = {
  'ADMIN001': {
    password: 'admin123',
    user: { id: 'emp-001', name: 'Arun Sharma', employeeCode: 'ADMIN001', email: 'admin@company.com', department: 'IT', role: 'super_admin' },
  },
  'HR001': {
    password: 'hr123',
    user: { id: 'emp-002', name: 'Priya Patel', employeeCode: 'HR001', email: 'hr@company.com', department: 'HR', role: 'hr_manager' },
  },
  'EMP001': {
    password: 'emp123',
    user: { id: 'emp-003', name: 'Vikram Kumar', employeeCode: 'EMP001', email: 'vikram@company.com', department: 'Engineering', role: 'employee' },
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('occutrack_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (employeeCode: string, password: string) => {
    await new Promise(r => setTimeout(r, 800));
    const account = demoAccounts[employeeCode.toUpperCase()];
    if (account && account.password === password) {
      setUser(account.user);
      localStorage.setItem('occutrack_user', JSON.stringify(account.user));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('occutrack_user');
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

export function getRoleRedirect(role: UserRole): string {
  switch (role) {
    case 'super_admin': return '/admin';
    case 'hr_manager': return '/attendance';
    case 'employee': return '/my-attendance';
  }
}
