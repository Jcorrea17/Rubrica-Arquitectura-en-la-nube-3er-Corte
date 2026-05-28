// src/app.js
// Configuración central de la aplicación Express
// Aquí se registran middlewares y rutas

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const errorHandler = require("./middlewares/errorHandler");

// Importar routers
const pacientesRoutes = require("./routes/pacientesRoutes");
const medicosRoutes = require("./routes/medicosRoutes");
const citasRoutes = require("./routes/citasRoutes");

const app = express();

// ─── Middlewares globales ───────────────────────────────────────
// Permite peticiones desde cualquier origen (útil durante desarrollo)
app.use(cors());

// Parsear el body de las peticiones como JSON
app.use(express.json());

// Logger de peticiones HTTP en consola (formato: GET /api/pacientes 200 12ms)
app.use(morgan("dev"));

// ─── Rutas de la API ────────────────────────────────────────────
// Todas las rutas de la API están bajo el prefijo /api
app.use("/api/pacientes", pacientesRoutes);
app.use("/api/medicos", medicosRoutes);
app.use("/api/citas", citasRoutes);

// ─── Ruta raíz: health check / bienvenida ───────────────────────
app.get("/", (req, res) => {
  res.status(200).json({
    ok: true,
    mensaje: "🏥 Clínica API - Sistema de Gestión de Citas Médicas",
    version: "1.0.0",
    endpoints: {
      pacientes: "/api/pacientes",
      medicos: "/api/medicos",
      citas: "/api/citas",
      estadisticas: "/api/citas/estadisticas",
    },
    documentacion: "Ver README.md para la guía completa de uso",
  });
});

// ─── Ruta no encontrada (404) ───────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    mensaje: `La ruta ${req.originalUrl} no existe en esta API`,
  });
});

// ─── Middleware global de errores (debe ir al final) ────────────
app.use(errorHandler);

module.exports = app;
