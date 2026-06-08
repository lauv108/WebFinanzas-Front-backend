import React, { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Tooltip, Legend, Title
} from 'chart.js';
import { dashboardService } from '../services/api';
import { useMoneda } from '../hooks/useCustomHooks';
import { useApp } from '../context/AppContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title);

export default function Dashboard() {
  const [datos, setDatos]     = useState(null);
  const [cargando, setCarg]   = useState(true);
  const formatCOP             = useMoneda();
  const { usuario }           = useApp();

  useEffect(() => {
    dashboardService.resumen()
      .then(r => setDatos(r.data))
      .catch(() => {})
      .finally(() => setCarg(false));
  }, []);

  if (cargando) return (
    <div>
      <div className="page-header"><div className="skeleton" style={{ width: 200, height: 36 }}/></div>
      <div className="grid-4">
        {[1,2,3,4].map(i => <div key={i} className="card skeleton" style={{ height: 100 }}/>)}
      </div>
    </div>
  );

  const resumen = datos?.resumenMes || {};
  const evoluc  = datos?.evolucion  || [];
  const catData = datos?.gastosPorCategoria || [];

  const chartBar = {
    labels: evoluc.map(e => {
      const [y, m] = e.mes.split('-');
      return new Date(y, m - 1).toLocaleDateString('es-CO', { month: 'short' });
    }),
    datasets: [
      { label: 'Ingresos', data: evoluc.map(e => e.ingresos), backgroundColor: 'rgba(16,185,129,0.7)', borderRadius: 6 },
      { label: 'Gastos',   data: evoluc.map(e => e.gastos),   backgroundColor: 'rgba(239,68,68,0.7)',  borderRadius: 6 },
    ]
  };

  const chartDough = catData.length ? {
    labels: catData.slice(0,6).map(c => `${c.icono} ${c.nombre}`),
    datasets: [{ data: catData.slice(0,6).map(c => c.total), backgroundColor: catData.slice(0,6).map(c => c.color), borderWidth: 0, hoverOffset: 6 }]
  } : null;

  const chartOpts = {
    responsive: true,
    plugins: { legend: { labels: { color: '#8fa3c0', font: { size: 11 } } } },
    scales: { x: { ticks: { color: '#8fa3c0' }, grid: { color: '#1e2d45' } }, y: { ticks: { color: '#8fa3c0' }, grid: { color: '#1e2d45' } } }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">👋 Hola, {usuario?.nombre?.split(' ')[0] || 'Usuario'}</h1>
          <p className="page-sub">Resumen financiero de {new Date().toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })}</p>
        </div>
      </div>

      {/* Tarjetas resumen */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[
          { titulo: 'Balance del mes',  valor: resumen.balance  || 0, clase: (resumen.balance || 0) >= 0 ? 'green' : 'red', icono: '💼' },
          { titulo: 'Ingresos del mes', valor: resumen.ingresos || 0, clase: 'green', icono: '📥' },
          { titulo: 'Gastos del mes',   valor: resumen.gastos   || 0, clase: 'red',   icono: '📤' },
          { titulo: 'Total transacciones', valor: datos?.ultimasTransacciones?.length || 0, clase: 'blue', icono: '🔢', esCantidad: true },
        ].map(({ titulo, valor, clase, icono, esCantidad }) => (
          <div className="card" key={titulo}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p className="card-title">{titulo}</p>
                <p className={`card-value ${clase}`}>{esCantidad ? valor : formatCOP(valor)}</p>
              </div>
              <span style={{ fontSize: '1.8rem' }}>{icono}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Gráficos */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontWeight: 700 }}>📊 Evolución últimos 6 meses</h3>
          <Bar data={chartBar} options={chartOpts}/>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontWeight: 700 }}>🎯 Gastos por categoría</h3>
          {chartDough
            ? <Doughnut data={chartDough} options={{ responsive: true, plugins: { legend: { position: 'right', labels: { color: '#8fa3c0', font: { size: 11 } } } } }}/>
            : <p style={{ color: 'var(--text3)', textAlign: 'center', padding: '40px 0' }}>Sin datos de gastos este mes</p>
          }
        </div>
      </div>

      {/* Últimas transacciones */}
      <div className="card">
        <h3 style={{ marginBottom: 16, fontWeight: 700 }}>🕐 Últimas transacciones</h3>
        {(datos?.ultimasTransacciones || []).length === 0
          ? <p style={{ color: 'var(--text3)', textAlign: 'center', padding: '24px 0' }}>No hay transacciones aún. ¡Empieza registrando la primera!</p>
          : (
            <table>
              <thead><tr><th>Descripción</th><th>Tipo</th><th>Monto</th><th>Fecha</th></tr></thead>
              <tbody>
                {(datos?.ultimasTransacciones || []).map(t => (
                  <tr key={t.id}>
                    <td>{t.descripcion}</td>
                    <td><span className={`badge badge-${t.tipo === 'ingreso' ? 'green' : 'red'}`}>{t.tipo}</span></td>
                    <td style={{ fontFamily: 'var(--mono)', color: t.tipo === 'ingreso' ? 'var(--green)' : 'var(--red)' }}>
                      {t.tipo === 'ingreso' ? '+' : '-'}{formatCOP(t.monto)}
                    </td>
                    <td style={{ color: 'var(--text3)' }}>{t.fecha}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>
    </div>
  );
}
