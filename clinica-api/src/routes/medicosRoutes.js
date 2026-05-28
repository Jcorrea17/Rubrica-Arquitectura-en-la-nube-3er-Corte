// src/routes/medicosRoutes.js
// Definición de rutas para el recurso /api/medicos

const express = require("express");
const router = express.Router();
const {
  obtenerMedicos,
  obtenerMedicoPorId,
  crearMedico,
  actualizarMedico,
  eliminarMedico,
} = require("../controllers/medicosController");

// GET  /api/medicos        → lista todos (filtro por ?especialidad=)
// POST /api/medicos        → crea un nuevo médico
router.route("/").get(obtenerMedicos).post(crearMedico);

// GET    /api/medicos/:id  → obtiene uno
// PUT    /api/medicos/:id  → actualiza uno
// DELETE /api/medicos/:id  → eliminación lógica
router.route("/:id").get(obtenerMedicoPorId).put(actualizarMedico).delete(eliminarMedico);

module.exports = router;
