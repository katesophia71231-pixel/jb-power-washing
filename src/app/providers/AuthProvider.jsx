import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:4000"
).replace(/\/+$/, "");

async function authRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}/api/auth${endpoint}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      result.message || "An authentication error occurred.",
    );
    error.status = response.status;
    throw error;
  }

  return result;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshUser = useCallback(async () => {
    try {
      const result = await authRequest("/me");

      setUser(result.data.user);
      setError(null);

      return result.data.user;
    } catch (requestError) {
      if (requestError.status === 401) {
        setUser(null);
        return null;
      }

      setError(requestError.message);
      throw requestError;
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initializeAuthentication() {
      try {
        const result = await authRequest("/me");

        if (active) {
          setUser(result.data.user);
        }
      } catch (requestError) {
        if (active) {
          setUser(null);

          if (requestError.status !== 401) {
            setError(requestError.message);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initializeAuthentication();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    setError(null);

    const result = await authRequest("/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    setUser(result.data.user);

    return result.data.user;
  }, []);

  const register = useCallback(async (details) => {
    setError(null);

    return authRequest("/register", {
      method: "POST",
      body: JSON.stringify(details),
    });
  }, []);

  const logout = useCallback(async () => {
    setError(null);

    try {
      await authRequest("/logout", {
        method: "POST",
      });
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, error, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
}
