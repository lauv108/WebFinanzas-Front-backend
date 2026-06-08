import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor: añadir token JWT a cada request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('wf_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor: manejar 401 globalmente
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('wf_token');
      localStorage.removeItem('wf_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authService = {
  register: (data)   => api.post('/auth/register', data),
  login:    (data)   => api.post('/auth/login', data),
  me:       ()       => api.get('/auth/me'),
  perfil:   (data)   => api.put('/auth/perfil', data),
};

// ─── Transacciones ────────────────────────────────────────────────────────────
export const transaccionService = {
  listar:   (params) => api.get('/transacciones', { params }),
  obtener:  (id)     => api.get(`/transacciones/${id}`),
  crear:    (data)   => api.post('/transacciones', data),
  editar:   (id, d)  => api.put(`/transacciones/${id}`, d),
  eliminar: (id)     => api.delete(`/transacciones/${id}`),
};

// ─── Presupuestos ──────────────────────────────────────────────────────────────
export const presupuestoService = {
  listar:   (mes)    => api.get('/presupuestos', { params: { mes } }),
  crear:    (data)   => api.post('/presupuestos', data),
  editar:   (id, d)  => api.put(`/presupuestos/${id}`, d),
  eliminar: (id)     => api.delete(`/presupuestos/${id}`),
};

// ─── Categorías ───────────────────────────────────────────────────────────────
export const categoriaService = {
  listar:    ()      => api.get('/categorias'),
  porTipo:   (tipo)  => api.get(`/categorias/${tipo}`),
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const dashboardService = {
  resumen: () => api.get('/dashboard'),
};

export default api;
