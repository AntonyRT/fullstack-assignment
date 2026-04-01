import React, { createContext, useState, useEffect, ReactNode } from 'react';

export type UserType = 'tutor' | 'lecturer' | null;

export interface AuthContextType {
  isAuthenticated: boolean;
  userType: UserType;
  user: any;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  userType: null,
  user: null,
  login: async () => false,
  logout: () => {},
});

export interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userType, setUserType] = useState<UserType>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Check if user is already logged in from localStorage
    const storedUser = localStorage.getItem('tt_user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setIsAuthenticated(true);
      setUser(userData);
      setUserType(userData.type);
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // For this prototype, checking against localStorage data
    const users = JSON.parse(localStorage.getItem('tt_users') || '[]');
    const foundUser = users.find((u: any) => u.email === email && u.password === password);
    
    if (foundUser) {
      setIsAuthenticated(true);
      setUser(foundUser);
      setUserType(foundUser.type);
      
      // Save the logged-in user to localStorage
      localStorage.setItem('tt_user', JSON.stringify(foundUser));
      return true;
    }
    
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setUserType(null);
    localStorage.removeItem('tt_user');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userType, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};