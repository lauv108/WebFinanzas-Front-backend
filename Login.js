import { useState, useEffect, useCallback } from 'react';
import { transaccionService, presupuestoService, categoriaService } from '../services/api';

// ─── useFormulario ────────────────────────────────────────────────────────────
export function useFormulario(inicial, onSubmit) {
  const [valores, setValores] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setValores(v => ({ ...v, [name]: value }));
    if (errores[name]) setErrores(e => { const c = { ...e }; delete c[name]; return c; });
  }, [errores]);

  const reset = useCallback(() => { setValores(inicial); setErrores({}); }, [inicial]);

  const handleSubmit = useCallback(async (e) => {
    e?.preventDefault();
    setEnviando(true);
    try { await onSubmit(valores); }
    finally { setEnviando(false); }
  }, [valores, onSubmit]);

  return { valores, setValores, errores, setErrores, enviando, handleChange, handleSubmit, reset };
}

// ─── useTransacciones ─────────────────────────────────────────────────────────
export function useTransacciones(filtros = {}) {
  const [data, setData]       = useState([]);
  const [cargando, setCarg]   = useState(true);
  const [error, setError]     = useState(null);
  const [total, setTotal]     = useState(0);

  const cargar = useCallback(async () => {
    setCarg(true);
    try {
      const r = await transaccionService.listar(filtros);
      setData(r.data.data);
      setTotal(r.data.total);
    } catch (e) {
      setError(e.message);
    } finally {
      setCarg(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filtros)]);

  useEffect(() => { cargar(); }, [cargar]);
  return { data, cargando, error, total, recargar: cargar };
}

// ─── useCategorias ────────────────────────────────────────────────────────────
export function useCategorias() {
  const [categorias, setCats] = useState([]);
  useEffect(() => {
    categoriaService.listar().then(r => setCats(r.data)).catch(() => {});
  }, []);
  return categorias;
}

// ─── usePresupuestos ──────────────────────────────────────────────────────────
export function usePresupuestos(mes) {
  const [data, setData]     = useState([]);
  const [cargando, setCarg] = useState(true);

  const cargar = useCallback(async () => {
    setCarg(true);
    try {
      const r = await presupuestoService.listar(mes);
      setData(r.data.data);
    } catch {}
    finally { setCarg(false); }
  }, [mes]);

  useEffect(() => { cargar(); }, [cargar]);
  return { data, cargando, recargar: cargar };
}

// ─── useMoneda ────────────────────────────────────────────────────────────────
export function useMoneda() {
  return (monto) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 })
      .format(monto);
}
