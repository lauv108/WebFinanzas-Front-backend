# WebFinanzas — Tu dinero, tu control

Aplicación web fullstack de gestión de finanzas personales construida con **React.js** (frontend) y **Node.js/Express** (backend).

---

## Arquitectura

```
WebFinanzas/
├── backend/          ← API REST con Node.js + Express
│   ├── server.js     ← Servidor principal
│   ├── db.js         ← Base de datos en memoria
│   ├── middleware/
│   │   └── auth.js   ← JWT middleware
│   └── routes/
│       ├── auth.js
│       ├── transacciones.js
│       ├── presupuestos.js
│       ├── categorias.js
│       └── dashboard.js
└── frontend/         ← SPA con React.js
    └── src/
        ├── context/  ← Context API + useReducer
        ├── hooks/    ← Custom Hooks
        ├── pages/    ← 5 páginas
        ├── services/ ← Axios API client
        └── components/
```

## Instalación y uso local

### 1. Clonar el repositorio
```bash
git clone https://github.com/lauv108/WebFinanzas.git
cd WebFinanzas
```

### 2. Iniciar el Backend
```bash
cd backend
npm install
npm run dev        # Puerto 5000
```

### 3. Iniciar el Frontend (nueva terminal)
```bash
cd frontend
npm install
npm start          # Puerto 3000
```

### 4. Abrir en el navegador
```
http://localhost:3000
```

## Endpoints de la API

| Método | Ruta                        | Descripción           |
|--------|-----------------------------|-----------------------|
| POST   | /api/auth/register          | Registro de usuario   |
| POST   | /api/auth/login             | Inicio de sesión      |
| GET    | /api/auth/me                | Perfil del usuario    |
| GET    | /api/transacciones          | Listar transacciones  |
| POST   | /api/transacciones          | Crear transacción     |
| PUT    | /api/transacciones/:id      | Editar transacción    |
| DELETE | /api/transacciones/:id      | Eliminar transacción  |
| GET    | /api/presupuestos           | Listar presupuestos   |
| POST   | /api/presupuestos           | Crear presupuesto     |
| DELETE | /api/presupuestos/:id       | Eliminar presupuesto  |
| GET    | /api/categorias             | Listar categorías     |
| GET    | /api/dashboard              | Resumen financiero    |
| GET    | /api/health                 | Estado del servidor   |

## Stack tecnológico

**Frontend:**
- React 18 + React Router v6
- Axios (HTTP client)
- Context API + useReducer (estado global)
- Chart.js + react-chartjs-2 (gráficos)
- Custom Hooks

**Backend:**
- Node.js + Express
- JWT (autenticación)
- bcryptjs (hashing de contraseñas)
- express-validator (validación)
- CORS configurado

## 👤 Información académica

- **Estudiante:** Laura Daniela Velásquez Marín
- **Docente:** Diana Toquica
- **Materia:** Desarrollo de Aplicaciones Web
- **Institución:** Corporación Universitaria Iberoamericana
