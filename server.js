import React, { useState } from 'react';
import { useTransacciones, useCategorias, useMoneda } from '../hooks/useCustomHooks';

export default function Exportacion() {
  const [formato, setFormato]   = useState('csv');
  const [filtros]               = useState({});
  const { data }                = useTransacciones(filtros);
  const categorias               = useCategorias();
  const formatCOP                = useMoneda();
  const [exportado, setExp]     = useState(false);

  const getCatNombre = (id) => {
    const c = categorias.find(c => c.id === id);
    return c ? `${c.icono} ${c.nombre}` : 'Sin categoría';
  };

  const exportarCSV = () => {
    const header = ['ID','Descripción','Tipo','Monto','Categoría','Fecha','Nota'];
    const rows = data.map(t => [
      t.id, `"${t.descripcion}"`, t.tipo, t.monto,
      `"${getCatNombre(t.categoriaId)}"`, t.fecha, `"${t.nota || ''}"`
    ]);
    const csv = [header, ...rows].map(r => r.join(',')).join('\n');
    descargar(csv, 'webfinanzas_transacciones.csv', 'text/csv');
  };

  const exportarJSON = () => {
    const exportData = {
      exportado_en: new Date().toISOString(),
      total_registros: data.length,
      resumen: {
        ingresos: data.filter(t => t.tipo === 'ingreso').reduce((s, t) => s + t.monto, 0),
        gastos:   data.filter(t => t.tipo === 'gasto').reduce((s, t) => s + t.monto, 0),
      },
      transacciones: data.map(t => ({ ...t, categoriaNombre: getCatNombre(t.categoriaId) }))
    };
    descargar(JSON.stringify(exportData, null, 2), 'webfinanzas_transacciones.json', 'application/json');
  };

  const descargar = (contenido, nombre, tipo) => {
    const blob = new Blob([contenido], { type: `${tipo};charset=utf-8;` });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = nombre; a.click();
    URL.revokeObjectURL(url);
    setExp(true);
    setTimeout(() => setExp(false), 2000);
  };

  const handleExportar = () => {
    if (formato === 'csv') exportarCSV();
    else exportarJSON();
  };

  const totalIngresos = data.filter(t => t.tipo === 'ingreso').reduce((s, t) => s + t.monto, 0);
  const totalGastos   = data.filter(t => t.tipo === 'gasto').reduce((s, t) => s + t.monto, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">📤 Exportación</h1>
          <p className="page-sub">Descarga tus datos en el formato que prefieras</p>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontWeight: 700 }}>📋 Resumen de datos</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Total transacciones', valor: data.length, icono: '🔢' },
              { label: 'Ingresos totales',     valor: formatCOP(totalIngresos), icono: '📥' },
              { label: 'Gastos totales',       valor: formatCOP(totalGastos),   icono: '📤' },
              { label: 'Balance total',        valor: formatCOP(totalIngresos - totalGastos), icono: '💼' },
            ].map(({ label, valor, icono }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text2)' }}>{icono} {label}</span>
                <span style={{ fontWeight: 700, fontFamily: 'var(--mono)' }}>{valor}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16, fontWeight: 700 }}>⚙️ Opciones de exportación</h3>
          <div className="form-group">
            <label className="form-label">Formato</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {['csv', 'json'].map(f => (
                <button key={f} className={`btn ${formato === f ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFormato(f)} style={{ flex: 1, justifyContent: 'center' }}>
                  {f === 'csv' ? '📊 CSV' : '🗂️ JSON'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: 14, marginBottom: 16, fontSize: '0.85rem', color: 'var(--text2)' }}>
            {formato === 'csv'
              ? '📊 CSV es compatible con Excel, Google Sheets y cualquier hoja de cálculo.'
              : '🗂️ JSON incluye metadatos completos y es ideal para importar en otras apps.'}
          </div>

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
            onClick={handleExportar} disabled={data.length === 0 || exportado}>
            {exportado ? '✅ ¡Descargado!' : `⬇️ Exportar ${data.length} transacciones`}
          </button>

          {data.length === 0 && (
            <p style={{ color: 'var(--text3)', fontSize: '0.85rem', textAlign: 'center', marginTop: 10 }}>
              No hay transacciones para exportar
            </p>
          )}
        </div>
      </div>

      {/* Vista previa */}
      {data.length > 0 && (
        <div className="table-container">
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Vista previa (primeras 10)</span>
          </div>
          <table>
            <thead><tr><th>Descripción</th><th>Tipo</th><th>Monto</th><th>Categoría</th><th>Fecha</th></tr></thead>
            <tbody>
              {data.slice(0, 10).map(t => (
                <tr key={t.id}>
                  <td>{t.descripcion}</td>
                  <td><span className={`badge badge-${t.tipo === 'ingreso' ? 'green' : 'red'}`}>{t.tipo}</span></td>
                  <td style={{ fontFamily: 'var(--mono)', color: t.tipo === 'ingreso' ? 'var(--green)' : 'var(--red)' }}>
                    {t.tipo === 'ingreso' ? '+' : '-'}{formatCOP(t.monto)}
                  </td>
                  <td>{getCatNombre(t.categoriaId)}</td>
                  <td style={{ color: 'var(--text3)' }}>{t.fecha}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
