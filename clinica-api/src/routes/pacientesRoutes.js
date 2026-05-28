// src/routes/pacientesRoutes.js
// Definición de rutas para el recurso /api/pacientes

const express = require("express");
const router = express.Router();
const {
  obtenerPacientes,
  obtenerPacientePorId,
  crearPaciente,
  actualizarPaciente,
  eliminarPaciente,
} = require("../controllers/pacientesController");

// GET    /api/pacientes          → lista todos (con paginación y búsqueda)
// POST   /api/pacientes          → crea un nuevo paciente
router.route("/").get(obtenerPacientes).post(crearPaciente);

// GET    /api/pacientes/:id      → obtiene uno por ID
// PUT    /api/pacientes/:id      → actualiza uno por ID
// DELETE /api/pacientes/:id      → eliminación lógica
router.route("/:id").get(obtenerPacientePorId).put(actualizarPaciente).delete(eliminarPaciente);

module.exports = router;
