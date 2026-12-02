
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';

import { apiRequest } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the existing login session after page refresh.
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const response = await apiRequest('/auth/me');

        if (active) {
          setUser(response.user || null);
        }
      } catch (error) {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({
    user,
    loading,

    // Email and password login
    async login(credentials) {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      });

      setUser(response.user || null);
      return response;
    },

    // New account registration
    async register(details) {
      const response = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(details)
      });

      setUser(response.user || null);
      return response;
    },

    // Google login
    async googleLogin(credential) {
      const response = await apiRequest('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ credential })
      });

      setUser(response.user || null);
      return response;
    },

    // Logout and clear the server-side cookie.
    async logout() {
      await apiRequest('/auth/logout', {
        method: 'POST'
      });

      setUser(null);
    },

    // Refresh the current user manually when needed.
    async refreshUser() {
      try {
        const response = await apiRequest('/auth/me');
        setUser(response.user || null);
        return response.user;
      } catch (error) {
        setUser(null);
        return null;
      }
    }
  }), [user, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return value;
}
