import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { apiService, User } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      setLoading(true);
      // Check if user is already authenticated
      const userData = await apiService.getUserInformation();
      if (userData?.user) {
        console.log('User already authenticated:', userData.user.email);
        setUser(userData.user);
      }
    } catch (error: any) {
      console.log('No authenticated user or invalid token');
      // Clear any stale/invalid tokens
      await apiService.clearAccessToken();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const { user: loggedInUser } = await apiService.login({ email, password });
      console.log('User logged in:', loggedInUser.email);
      setUser(loggedInUser);
    } catch (error) {
      throw error;
    }
  };

  const signup = async (signupData: any) => {
    try {
      // Note: The actual signup with OTP is handled in SignupScreen
      // This function is only called after OTP verification to login
      await login(signupData.email, signupData.password);
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    console.log('=== LOGOUT STARTED ===');
    console.log('Current user:', user?.email);
    
    try {
      // Call server logout endpoint
      await apiService.logout();
      console.log('Server logout successful');
    } catch (error) {
      console.error('Error during server logout:', error);
    }
    
    // Immediately set user to null
    setUser(null);
    console.log('User state cleared');
    
    console.log('=== LOGOUT COMPLETE ===');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
