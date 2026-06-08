import React from 'react';
import { useApp } from '../context/AppContext';

export default function Notificacion() {
  const { notif } = useApp();
  if (!notif) return null;
  return (
    <div className={`notif notif-${notif.tipo}`}>
      {notif.tipo === 'exito' && '✅ '}{notif.tipo === 'error' && '❌ '}{notif.tipo === 'info' && 'ℹ️ '}
      {notif.mensaje}
    </div>
  );
}
