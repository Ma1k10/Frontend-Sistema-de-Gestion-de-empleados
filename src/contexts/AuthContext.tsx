import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { authService } from '../services/auth';

// Types
interface User {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

interface AuthContextType extends AuthState {
  login: (correo: string, contraseña: string) => Promise<any>;
  logout: () => void;
  clearError: () => void;
  hasRole: (role: string) => boolean;
  isAdmin: () => boolean;
  isEmployee: () => boolean;
  isUser: () => boolean;
}

// Actions
const AUTH_ACTIONS = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  CLEAR_ERROR: 'CLEAR_ERROR',
  LOAD_USER_START: 'LOAD_USER_START',
  LOAD_USER_SUCCESS: 'LOAD_USER_SUCCESS',
  LOAD_USER_FAILURE: 'LOAD_USER_FAILURE',
};

// Initial state
const initialState: AuthState = {
  user: null,
  token: null, // El token viaja en una cookie httpOnly; no se guarda en el cliente
  loading: true,
  error: null,
  isAuthenticated: false,
};

// Reducer
const authReducer = (state: AuthState, action: any): AuthState => {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
      return {
        ...state,
        loading: true,
        error: null,
      };
    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        loading: false,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        error: null,
      };
    case AUTH_ACTIONS.LOGIN_FAILURE:
      return {
        ...state,
        loading: false,
        user: null,
        token: null,
        isAuthenticated: false,
        error: action.payload,
      };
    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      };
    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    case AUTH_ACTIONS.LOAD_USER_START:
      return {
        ...state,
        loading: true,
      };
    case AUTH_ACTIONS.LOAD_USER_SUCCESS:
      return {
        ...state,
        loading: false,
        user: action.payload,
        token: null,
        isAuthenticated: true,
        error: null,
      };
    case AUTH_ACTIONS.LOAD_USER_FAILURE:
      return {
        ...state,
        loading: false,
        user: null,
        token: null,
        isAuthenticated: false,
      };
    default:
      return state;
  }
};

// Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Cargar usuario al montar: valida la sesión contra el backend usando la
  // cookie httpOnly. El usuario en localStorage es solo una caché de UI.
  useEffect(() => {
    const loadUser = async () => {
      dispatch({ type: AUTH_ACTIONS.LOAD_USER_START });
      const userStr = localStorage.getItem('user');

      if (!userStr) {
        dispatch({ type: AUTH_ACTIONS.LOAD_USER_FAILURE });
        return;
      }

      try {
        const { user } = await authService.getProfile();
        localStorage.setItem('user', JSON.stringify(user));
        dispatch({ type: AUTH_ACTIONS.LOAD_USER_SUCCESS, payload: user });
      } catch (error) {
        console.error('Error loading user:', error);
        localStorage.removeItem('user');
        dispatch({ type: AUTH_ACTIONS.LOAD_USER_FAILURE });
      }
    };

    loadUser();
  }, []);

  // Login
  const login = useCallback(async (correo: string, contraseña: string) => {
    try {
      dispatch({ type: AUTH_ACTIONS.LOGIN_START });
      const data = await authService.login(correo, contraseña);
      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: { user: data.user, token: data.token }
      });
      return data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Error al iniciar sesión';
      dispatch({ type: AUTH_ACTIONS.LOGIN_FAILURE, payload: errorMessage });
      throw error;
    }
  }, []);

  // Logout
  const logout = useCallback(() => {
    authService.logout();
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  }, []);

  // Role helpers
  const hasRole = useCallback((role: string) => state.user?.rol === role, [state.user?.rol]);
  const isAdmin = useCallback(() => state.user?.rol === 'admin', [state.user?.rol]);
  const isEmployee = useCallback(() => state.user?.rol === 'empleado', [state.user?.rol]);
  const isUser = useCallback(() => state.user?.rol === 'usuario', [state.user?.rol]);

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    clearError,
    hasRole,
    isAdmin,
    isEmployee,
    isUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
