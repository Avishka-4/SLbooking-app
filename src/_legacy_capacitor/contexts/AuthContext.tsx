import { createContext, useContext, useState, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  bio?: string;
  avatar?: string;
  joinedDate: string;
}

interface AuthContextType {
  user: User | null;
  login: (userData: { email: string; name?: string; phone?: string }) => void;
  logout: () => void;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (userData: { email: string; name?: string; phone?: string }) => {
    // Simulate login with user data
    setUser({
      id: '1',
      name: userData.name || 'User',
      email: userData.email,
      phone: userData.phone || '+94 71 234 5678',
      location: 'Colombo, Sri Lanka',
      bio: 'Passionate traveler and local explorer. Love discovering the best of Sri Lanka.',
      joinedDate: 'March 2024',
    });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
