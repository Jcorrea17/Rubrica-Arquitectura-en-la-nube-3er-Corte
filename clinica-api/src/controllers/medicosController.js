// src/controllers/medicosController.js
// Lógica de negocio para el recurso Médicos

const Medico = require("../models/Medico");

// GET /api/medicos  — lista con filtro opcional por especialidad
const obtenerMedicos = async (req, res) => {
  try {
    const { especialidad } = req.query;
    const filtro = { activo: true };
    if (especialidad) filtro.especialidad = especialidad;

    const medicos = await Medico.find(filtro).sort({ apellido: 1 });
    res.status(200).json({ ok: true, total: medicos.length, data: medicos });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: "Error al obtener médicos", error: error.message });
  }
};

// GET /api/medicos/:id
const obtenerMedicoPorId = async (req, res) => {
  try {
    const medico = await Medico.findById(req.params.id);
    if (!medico || !medico.activo) {
      return res.status(404).json({ ok: false, mensaje: "Médico no encontrado" });
    }
    res.status(200).json({ ok: true, data: medico });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: "Error al obtener el médico", error: error.message });
  }
};

// POST /api/medicos
const crearMedico = async (req, res) => {
  try {
    const existe = await Medico.findOne({ matriculaProfesional: req.body.matriculaProfesional });
    if (existe) {
      return res.status(409).json({
        ok: false,
        mensaje: `Ya existe un médico con la matrícula ${req.body.matriculaProfesional}`,
      });
    }

    const nuevoMedico = new Medico(req.body);
    const medicoGuardado = await nuevoMedico.save();
    res.status(201).json({ ok: true, mensaje: "Médico registrado exitosamente", data: medicoGuardado });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errores = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ ok: false, mensaje: "Datos inválidos", errores });
    }
    res.status(500).json({ ok: false, mensaje: "Error al crear el médico", error: error.message });
  }
};

// PUT /api/medicos/:id
const actualizarMedico = async (req, res) => {
  try {
    const medicoActualizado = await Medico.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!medicoActualizado) {
      return res.status(404).json({ ok: false, mensaje: "Médico no encontrado" });
    }
    res.status(200).json({ ok: true, mensaje: "Médico actualizado correctamente", data: medicoActualizado });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errores = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ ok: false, mensaje: "Datos inválidos", errores });
    }
    res.status(500).json({ ok: false, mensaje: "Error al actualizar el médico", error: error.message });
  }
};

// DELETE /api/medicos/:id  — eliminación lógica
const eliminarMedico = async (req, res) => {
  try {
    const medico = await Medico.findByIdAndUpdate(req.params.id, { activo: false }, { new: true });
    if (!medico) {
      return res.status(404).json({ ok: false, mensaje: "Médico no encontrado" });
    }
    res.status(200).json({ ok: true, mensaje: `Dr. ${medico.nombre} ${medico.apellido} eliminado correctamente` });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: "Error al eliminar el médico", error: error.message });
  }
};

module.exports = { obtenerMedicos, obtenerMedicoPorId, crearMedico, actualizarMedico, eliminarMedico };
