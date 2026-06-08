import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authService } from '../services/api';

const AppContext = createContext();

// ─── Estado inicial ────────────────────────────────────────────────────────────
const initialState = {
  usuario:   null,
  token:     localStorage.getItem('wf_token') || null,
  cargando:  false,
  error:     null,
  notif:     null,   // { tipo: 'exito'|'error'|'info', mensaje: '' }
};

// ─── Reducer ──────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'SET_CARGANDO': return { ...state, cargando: action.payload };
    case 'SET_ERROR':    return { ...state, error: action.payload, cargando: false };
    case 'CLEAR_ERROR':  return { ...state, error: null };
    case 'SET_NOTIF':    return { ...state, notif: action.payload };
    case 'CLEAR_NOTIF':  return { ...state, notif: null };
    case 'LOGIN_OK':
      localStorage.setItem('wf_token', action.payload.token);
      localStorage.setItem('wf_user', JSON.stringify(action.payload.usuario));
      return { ...state, token: action.payload.token, usuario: action.payload.usuario, error: null };
    case 'LOGOUT':
      localStorage.removeItem('wf_token');
      localStorage.removeItem('wf_user');
      return { ...state, token: null, usuario: null };
    case 'SET_USUARIO':  return { ...state, usuario: action.payload };
    default: return state;
  }
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Cargar usuario al iniciar si hay token
  useEffect(() => {
    if (state.token && !state.usuario) {
      const stored = localStorage.getItem('wf_user');
      if (stored) {
        dispatch({ type: 'SET_USUARIO', payload: JSON.parse(stored) });
      } else {
        authService.me()
          .then(r => dispatch({ type: 'SET_USUARIO', payload: r.data }))
          .catch(() => dispatch({ type: 'LOGOUT' }));
      }
    }
  }, [state.token, state.usuario]);

  // Auto-limpiar notificaciones
  useEffect(() => {
    if (state.notif) {
      const t = setTimeout(() => dispatch({ type: 'CLEAR_NOTIF' }), 3500);
      return () => clearTimeout(t);
    }
  }, [state.notif]);

  const login = async (email, password) => {
    dispatch({ type: 'SET_CARGANDO', payload: true });
    try {
      const r = await authService.login({ email, password });
      dispatch({ type: 'LOGIN_OK', payload: r.data });
      return true;
    } catch (e) {
      dispatch({ type: 'SET_ERROR', payload: e.response?.data?.error || 'Error al iniciar sesión' });
      return false;
    } finally {
      dispatch({ type: 'SET_CARGANDO', payload: false });
    }
  };

  const register = async (nombre, email, password) => {
    dispatch({ type: 'SET_CARGANDO', payload: true });
    try {
      const r = await authService.register({ nombre, email, password });
      dispatch({ type: 'LOGIN_OK', payload: r.data });
      return true;
    } catch (e) {
      const msg = e.response?.data?.errors?.[0]?.msg || e.response?.data?.error || 'Error al registrarse';
      dispatch({ type: 'SET_ERROR', payload: msg });
      return false;
    } finally {
      dispatch({ type: 'SET_CARGANDO', payload: false });
    }
  };

  const logout = () => dispatch({ type: 'LOGOUT' });

  const notificar = (mensaje, tipo = 'exito') =>
    dispatch({ type: 'SET_NOTIF', payload: { mensaje, tipo } });

  return (
    <AppContext.Provider value={{ ...state, dispatch, login, register, logout, notificar }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
export default AppContext;
