import { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('smartdine_user'));
    } catch { return null; }
  });

  const login = async (email, password) => {
    const res = await authService.login(email, password);
    const { token, name, role } = res.data;
    localStorage.setItem('smartdine_token', token);
    localStorage.setItem('smartdine_user', JSON.stringify({ name, email, role }));
    setUser({ name, email, role });
    return role;
  };

  const logout = () => {
    localStorage.removeItem('smartdine_token');
    localStorage.removeItem('smartdine_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
