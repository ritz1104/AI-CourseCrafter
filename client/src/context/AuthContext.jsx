import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { apiService, tokenService, userService, handleApiError } from '../services/api';

// Initial state
const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Action types
const AuthActionTypes = {
  SET_LOADING: 'SET_LOADING',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_ERROR: 'SET_ERROR',
};

// Reducer function
const authReducer = (state, action) => {
  switch (action.type) {
    case AuthActionTypes.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case AuthActionTypes.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case AuthActionTypes.LOGIN_FAILURE:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };

    case AuthActionTypes.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };

    case AuthActionTypes.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case AuthActionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case AuthActionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// AuthProvider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check for existing authentication on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = tokenService.getToken();
        const user = userService.getUser();

        if (token && user && tokenService.isTokenValid()) {
          dispatch({
            type: AuthActionTypes.LOGIN_SUCCESS,
            payload: { user, token },
          });
        } else {
          // Clean up invalid/expired data
          tokenService.removeToken();
          userService.removeUser();
          dispatch({ type: AuthActionTypes.SET_LOADING, payload: false });
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        dispatch({ type: AuthActionTypes.SET_LOADING, payload: false });
      }
    };

    initializeAuth();
  }, []);

  // Login function
  const login = async (emailOrCredentials, password = null) => {
    try {
      dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
      
      // Handle both login(credentials) and login(email, password) formats
      const credentials = typeof emailOrCredentials === 'string' 
        ? { email: emailOrCredentials, password }
        : emailOrCredentials;
      
      const response = await apiService.auth.login(credentials);
      const { token, user } = response;

      // Store in localStorage
      tokenService.setToken(token);
      userService.setUser(user);

      dispatch({
        type: AuthActionTypes.LOGIN_SUCCESS,
        payload: { user, token },
      });

      return { success: true, data: response };
    } catch (error) {
      const errorInfo = handleApiError(error);
      dispatch({
        type: AuthActionTypes.LOGIN_FAILURE,
        payload: errorInfo.message,
      });
      return { success: false, error: errorInfo };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
      
      const response = await apiService.auth.register(userData);
      const { token, user } = response;

      // Store in localStorage
      tokenService.setToken(token);
      userService.setUser(user);

      dispatch({
        type: AuthActionTypes.LOGIN_SUCCESS,
        payload: { user, token },
      });

      return { success: true, data: response };
    } catch (error) {
      const errorInfo = handleApiError(error);
      dispatch({
        type: AuthActionTypes.LOGIN_FAILURE,
        payload: errorInfo.message,
      });
      return { success: false, error: errorInfo };
    }
  };

  // Logout function
  const logout = () => {
    apiService.auth.logout();
    dispatch({ type: AuthActionTypes.LOGOUT });
  };

  // Update user profile
  const updateProfile = async (updateData) => {
    try {
      const response = await apiService.auth.updateProfile(updateData);
      const updatedUser = response.user;

      userService.setUser(updatedUser);
      dispatch({
        type: AuthActionTypes.UPDATE_USER,
        payload: updatedUser,
      });

      return { success: true, data: response };
    } catch (error) {
      const errorInfo = handleApiError(error);
      dispatch({
        type: AuthActionTypes.SET_ERROR,
        payload: errorInfo.message,
      });
      return { success: false, error: errorInfo };
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: AuthActionTypes.CLEAR_ERROR });
  };

  // Context value
  const value = {
    // State
    user: state.user,
    token: state.token,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,

    // Actions
    login,
    register,
    logout,
    updateProfile,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Protected Route component
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-black"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = '/login';
    return null;
  }

  return children;
};

export default AuthContext;