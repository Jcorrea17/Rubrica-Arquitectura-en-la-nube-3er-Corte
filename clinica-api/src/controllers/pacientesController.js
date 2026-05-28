// src/controllers/pacientesController.js
// Lógica de negocio para el recurso Pacientes

const Paciente = require("../models/Paciente");

// ─────────────────────────────────────────────
//  GET /api/pacientes
//  Lista todos los pacientes activos con soporte
//  para búsqueda por nombre o cédula (?buscar=)
// ─────────────────────────────────────────────
const obtenerPacientes = async (req, res) => {
  try {
    const { buscar, page = 1, limit = 10 } = req.query;

    // Filtro base: solo pacientes activos
    const filtro = { activo: true };

    // Si viene el parámetro ?buscar=, filtramos por nombre, apellido o cédula
    if (buscar) {
      filtro.$or = [
        { nombre: { $regex: buscar, $options: "i" } },
        { apellido: { $regex: buscar, $options: "i" } },
        { cedula: { $regex: buscar, $options: "i" } },
      ];
    }

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Paciente.countDocuments(filtro);
    const pacientes = await Paciente.find(filtro)
      .sort({ apellido: 1 }) // Ordenar alfabéticamente
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      ok: true,
      total,
      pagina: parseInt(page),
      totalPaginas: Math.ceil(total / parseInt(limit)),
      data: pacientes,
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: "Error al obtener pacientes", error: error.message });
  }
};

// ─────────────────────────────────────────────
//  GET /api/pacientes/:id
//  Obtiene un único paciente por su ID de MongoDB
// ─────────────────────────────────────────────
const obtenerPacientePorId = async (req, res) => {
  try {
    const paciente = await Paciente.findById(req.params.id);

    if (!paciente || !paciente.activo) {
      return res.status(404).json({ ok: false, mensaje: "Paciente no encontrado" });
    }

    res.status(200).json({ ok: true, data: paciente });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: "Error al obtener el paciente", error: error.message });
  }
};

// ─────────────────────────────────────────────
//  POST /api/pacientes
//  Crea un nuevo paciente
// ─────────────────────────────────────────────
const crearPaciente = async (req, res) => {
  try {
    // Verificar si ya existe un paciente con esa cédula
    const existe = await Paciente.findOne({ cedula: req.body.cedula });
    if (existe) {
      return res.status(409).json({
        ok: false,
        mensaje: `Ya existe un paciente registrado con la cédula ${req.body.cedula}`,
      });
    }

    const nuevoPaciente = new Paciente(req.body);
    const pacienteGuardado = await nuevoPaciente.save();

    res.status(201).json({
      ok: true,
      mensaje: "Paciente registrado exitosamente",
      data: pacienteGuardado,
    });
  } catch (error) {
    // Error de validación de Mongoose
    if (error.name === "ValidationError") {
      const errores = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ ok: false, mensaje: "Datos inválidos", errores });
    }
    res.status(500).json({ ok: false, mensaje: "Error al crear el paciente", error: error.message });
  }
};

// ─────────────────────────────────────────────
//  PUT /api/pacientes/:id
//  Actualiza los datos de un paciente existente
// ─────────────────────────────────────────────
const actualizarPaciente = async (req, res) => {
  try {
    // { new: true } devuelve el documento ya actualizado
    // { runValidators: true } aplica las validaciones del schema
    const pacienteActualizado = await Paciente.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!pacienteActualizado) {
      return res.status(404).json({ ok: false, mensaje: "Paciente no encontrado" });
    }

    res.status(200).json({
      ok: true,
      mensaje: "Paciente actualizado correctamente",
      data: pacienteActualizado,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errores = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ ok: false, mensaje: "Datos inválidos", errores });
    }
    res.status(500).json({ ok: false, mensaje: "Error al actualizar el paciente", error: error.message });
  }
};

// ─────────────────────────────────────────────
//  DELETE /api/pacientes/:id
//  Eliminación lógica: marca el paciente como inactivo
//  (no se borra físicamente de la BD)
// ─────────────────────────────────────────────
const eliminarPaciente = async (req, res) => {
  try {
    const paciente = await Paciente.findByIdAndUpdate(
      req.params.id,
      { activo: false },
      { new: true }
    );

    if (!paciente) {
      return res.status(404).json({ ok: false, mensaje: "Paciente no encontrado" });
    }

    res.status(200).json({
      ok: true,
      mensaje: `Paciente ${paciente.nombre} ${paciente.apellido} eliminado correctamente`,
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: "Error al eliminar el paciente", error: error.message });
  }
};

module.exports = {
  obtenerPacientes,
  obtenerPacientePorId,
  crearPaciente,
  actualizarPaciente,
  eliminarPaciente,
};
