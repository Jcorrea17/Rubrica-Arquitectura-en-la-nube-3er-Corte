// src/routes/citasRoutes.js
// Definición de rutas para el recurso /api/citas

const express = require("express");
const router = express.Router();
const {
  obtenerCitas,
  obtenerCitaPorId,
  crearCita,
  actualizarCita,
  cancelarCita,
  obtenerEstadisticas,
} = require("../controllers/citasController");

// Ruta especial de estadísticas (debe ir ANTES de /:id)
// GET /api/citas/estadisticas
router.get("/estadisticas", obtenerEstadisticas);

// GET  /api/citas   → lista todas (filtros: ?estado= ?medico= ?paciente= ?fecha=)
// POST /api/citas   → agenda una nueva cita
router.route("/").get(obtenerCitas).post(crearCita);

// GET    /api/citas/:id   → obtiene una
// PUT    /api/citas/:id   → actualiza (estado, diagnóstico, etc.)
// DELETE /api/citas/:id   → cancela la cita
router.route("/:id").get(obtenerCitaPorId).put(actualizarCita).delete(cancelarCita);

module.exports = router;
