import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const NAV = [
  { to: '/dashboard',     icon: '📊', label: 'Dashboard' },
  { to: '/transacciones', icon: '💳', label: 'Transacciones' },
  { to: '/presupuesto',   icon: '🎯', label: 'Presupuesto' },
  { to: '/resumen',       icon: '📈', label: 'Resumen' },
  { to: '/exportacion',   icon: '📤', label: 'Exportación' },
];

export default function Sidebar() {
  const { usuario, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  const iniciales = usuario?.nombre?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || 'WF';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>💰 WebFinanzas</h1>
        <p>Gestión financiera personal</p>
      </div>

      <nav className="sidebar-nav">
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-user">
        <div className="user-avatar">{iniciales}</div>
        <div className="user-info">
          <p>{usuario?.nombre || 'Usuario'}</p>
          <span>{usuario?.email || ''}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Cerrar sesión">⏻</button>
      </div>
    </aside>
  );
}
