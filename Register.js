import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Notificacion from './components/Notificacion';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transacciones from './pages/Transacciones';
import Presupuesto from './pages/Presupuesto';
import Resumen from './pages/Resumen';
import Exportacion from './pages/Exportacion';
import './index.css';

function PrivateRoute({ children }) {
  const { token } = useApp();
  return token ? children : <Navigate to="/login" replace />;
}

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}

function AppRoutes() {
  const { token } = useApp();
  return (
    <Routes>
      <Route path="/login"    element={token ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={token ? <Navigate to="/dashboard" /> : <Register />} />
      <Route path="/dashboard"     element={<PrivateRoute><AppLayout><Dashboard /></AppLayout></PrivateRoute>} />
      <Route path="/transacciones" element={<PrivateRoute><AppLayout><Transacciones /></AppLayout></PrivateRoute>} />
      <Route path="/presupuesto"   element={<PrivateRoute><AppLayout><Presupuesto /></AppLayout></PrivateRoute>} />
      <Route path="/resumen"       element={<PrivateRoute><AppLayout><Resumen /></AppLayout></PrivateRoute>} />
      <Route path="/exportacion"   element={<PrivateRoute><AppLayout><Exportacion /></AppLayout></PrivateRoute>} />
      <Route path="*" element={<Navigate to={token ? '/dashboard' : '/login'} />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Notificacion />
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
