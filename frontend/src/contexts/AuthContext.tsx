import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';
import { authAPI } from '@/services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  register: (name: string, email: string, password: string, phone?: string, address?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  updateProfile: (data: { name?: string; phone?: string; address?: string }) => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('authToken');
      if (token) {
        try {
          const response = await authAPI.getMe();
          if (response.success && response.user) {
            setUser({
              id: response.user.id,
              email: response.user.email,
              name: response.user.name,
              phone: response.user.phone,
              address: response.user.address,
              role: response.user.role
            });
          }
        } catch (error) {
          console.error('Auth check failed:', error);
          localStorage.removeItem('authToken');
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await authAPI.login(email, password);

      if (response.success && response.user) {
        setUser({
          id: response.user.id,
          email: response.user.email,
          name: response.user.name,
          phone: response.user.phone,
          address: response.user.address,
          role: response.user.role
        });
        return { success: true };
      }
      return { success: false, message: 'Invalid email or password' };
    } catch (error: any) {
      console.error('Login error:', error);
      return { success: false, message: error.message || 'Login failed' };
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    phone?: string,
    address?: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await authAPI.register(name, email, password, phone, address);

      if (response.success && response.user) {
        setUser({
          id: response.user.id,
          email: response.user.email,
          name: response.user.name,
          phone: response.user.phone,
          address: response.user.address,
          role: response.user.role
        });
        return { success: true };
      }
      return { success: false, message: 'Registration failed' };
    } catch (error: any) {
      console.error('Register error:', error);
      return { success: false, message: error.message || 'Registration failed' };
    }
  };

  const updateProfile = async (data: { name?: string; phone?: string; address?: string }): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await authAPI.updateProfile(data);

      if (response.success && response.user) {
        setUser({
          id: response.user.id,
          email: response.user.email,
          name: response.user.name,
          phone: response.user.phone,
          address: response.user.address,
          role: response.user.role
        });
        return { success: true };
      }
      return { success: false, message: 'Update failed' };
    } catch (error: any) {
      console.error('Update profile error:', error);
      return { success: false, message: error.message || 'Update failed' };
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isLoading,
        login,
        register,
        logout,
        updateProfile
      }}
    >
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