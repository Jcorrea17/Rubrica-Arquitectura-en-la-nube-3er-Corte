// src/controllers/citasController.js
// Lógica de negocio para el recurso Citas
// Es el controlador más completo: incluye validaciones de negocio

const Cita = require("../models/Cita");
const Paciente = require("../models/Paciente");
const Medico = require("../models/Medico");

// ─────────────────────────────────────────────
//  GET /api/citas
//  Lista citas con filtros opcionales:
//  ?estado=Pendiente  ?medico=<id>  ?paciente=<id>  ?fecha=2024-06-15
// ─────────────────────────────────────────────
const obtenerCitas = async (req, res) => {
  try {
    const { estado, medico, paciente, fecha } = req.query;
    const filtro = {};

    if (estado) filtro.estado = estado;
    if (medico) filtro.medico = medico;
    if (paciente) filtro.paciente = paciente;

    // Filtrar por fecha exacta (un día completo)
    if (fecha) {
      const inicio = new Date(fecha);
      inicio.setHours(0, 0, 0, 0);
      const fin = new Date(fecha);
      fin.setHours(23, 59, 59, 999);
      filtro.fechaHora = { $gte: inicio, $lte: fin };
    }

    // .populate() trae los datos completos del paciente y médico referenciados
    const citas = await Cita.find(filtro)
      .populate("paciente", "nombre apellido cedula telefono")
      .populate("medico", "nombre apellido especialidad")
      .sort({ fechaHora: 1 }); // Ordenar por fecha más próxima primero

    res.status(200).json({ ok: true, total: citas.length, data: citas });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: "Error al obtener citas", error: error.message });
  }
};

// ─────────────────────────────────────────────
//  GET /api/citas/:id
// ─────────────────────────────────────────────
const obtenerCitaPorId = async (req, res) => {
  try {
    const cita = await Cita.findById(req.params.id)
      .populate("paciente", "nombre apellido cedula telefono email tipoSangre alergias")
      .populate("medico", "nombre apellido especialidad telefono email");

    if (!cita) {
      return res.status(404).json({ ok: false, mensaje: "Cita no encontrada" });
    }

    res.status(200).json({ ok: true, data: cita });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: "Error al obtener la cita", error: error.message });
  }
};

// ─────────────────────────────────────────────
//  POST /api/citas
//  Agenda una nueva cita con validaciones de negocio
// ─────────────────────────────────────────────
const crearCita = async (req, res) => {
  try {
    const { paciente, medico, fechaHora, motivo, duracionMinutos } = req.body;

    // 1. Verificar que el paciente existe y está activo
    const pacienteExiste = await Paciente.findById(paciente);
    if (!pacienteExiste || !pacienteExiste.activo) {
      return res.status(404).json({ ok: false, mensaje: "El paciente especificado no existe o está inactivo" });
    }

    // 2. Verificar que el médico existe y está activo
    const medicoExiste = await Medico.findById(medico);
    if (!medicoExiste || !medicoExiste.activo) {
      return res.status(404).json({ ok: false, mensaje: "El médico especificado no existe o está inactivo" });
    }

    // 3. Verificar que la cita no sea en el pasado
    const ahora = new Date();
    const fechaCita = new Date(fechaHora);
    if (fechaCita < ahora) {
      return res.status(400).json({ ok: false, mensaje: "No se puede agendar una cita en el pasado" });
    }

    // 4. Verificar disponibilidad del médico (sin traslape de horarios)
    const duracion = duracionMinutos || 30;
    const finCita = new Date(fechaCita.getTime() + duracion * 60000);

    const conflicto = await Cita.findOne({
      medico,
      estado: { $nin: ["Cancelada", "Completada"] }, // Ignorar citas canceladas/completadas
      fechaHora: { $lt: finCita },
      $expr: {
        $gt: [
          { $add: ["$fechaHora", { $multiply: ["$duracionMinutos", 60000] }] },
          fechaCita.getTime(),
        ],
      },
    });

    if (conflicto) {
      return res.status(409).json({
        ok: false,
        mensaje: "El médico ya tiene una cita agendada en ese horario. Por favor, elige otro horario.",
        citaConflicto: conflicto.fechaHora,
      });
    }

    // 5. Crear la cita si todo está OK
    const nuevaCita = new Cita(req.body);
    const citaGuardada = await nuevaCita.save();

    // Devolver la cita con los datos de paciente y médico ya poblados
    const citaPopulada = await Cita.findById(citaGuardada._id)
      .populate("paciente", "nombre apellido cedula")
      .populate("medico", "nombre apellido especialidad");

    res.status(201).json({
      ok: true,
      mensaje: "Cita agendada exitosamente",
      data: citaPopulada,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errores = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ ok: false, mensaje: "Datos inválidos", errores });
    }
    res.status(500).json({ ok: false, mensaje: "Error al crear la cita", error: error.message });
  }
};

// ─────────────────────────────────────────────
//  PUT /api/citas/:id
//  Actualiza una cita (cambiar estado, agregar diagnóstico, etc.)
// ─────────────────────────────────────────────
const actualizarCita = async (req, res) => {
  try {
    // No permitir actualizar citas ya canceladas
    const citaActual = await Cita.findById(req.params.id);
    if (!citaActual) {
      return res.status(404).json({ ok: false, mensaje: "Cita no encontrada" });
    }
    if (citaActual.estado === "Cancelada") {
      return res.status(400).json({ ok: false, mensaje: "No se puede modificar una cita cancelada" });
    }

    const citaActualizada = await Cita.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("paciente", "nombre apellido cedula")
      .populate("medico", "nombre apellido especialidad");

    res.status(200).json({
      ok: true,
      mensaje: "Cita actualizada correctamente",
      data: citaActualizada,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errores = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ ok: false, mensaje: "Datos inválidos", errores });
    }
    res.status(500).json({ ok: false, mensaje: "Error al actualizar la cita", error: error.message });
  }
};

// ─────────────────────────────────────────────
//  DELETE /api/citas/:id
//  Cancela la cita (no se elimina físicamente)
// ─────────────────────────────────────────────
const cancelarCita = async (req, res) => {
  try {
    const cita = await Cita.findByIdAndUpdate(
      req.params.id,
      { estado: "Cancelada" },
      { new: true }
    );
    if (!cita) {
      return res.status(404).json({ ok: false, mensaje: "Cita no encontrada" });
    }
    res.status(200).json({ ok: true, mensaje: "Cita cancelada correctamente", data: cita });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: "Error al cancelar la cita", error: error.message });
  }
};

// ─────────────────────────────────────────────
//  GET /api/citas/estadisticas
//  Dashboard: resumen rápido para el video demo
// ─────────────────────────────────────────────
const obtenerEstadisticas = async (req, res) => {
  try {
    const [total, pendientes, completadas, canceladas, porEspecialidad] = await Promise.all([
      Cita.countDocuments(),
      Cita.countDocuments({ estado: "Pendiente" }),
      Cita.countDocuments({ estado: "Completada" }),
      Cita.countDocuments({ estado: "Cancelada" }),
      Cita.aggregate([
        { $lookup: { from: "medicos", localField: "medico", foreignField: "_id", as: "medicoData" } },
        { $unwind: "$medicoData" },
        { $group: { _id: "$medicoData.especialidad", total: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
    ]);

    res.status(200).json({
      ok: true,
      data: { total, pendientes, completadas, canceladas, porEspecialidad },
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: "Error al obtener estadísticas", error: error.message });
  }
};

module.exports = {
  obtenerCitas,
  obtenerCitaPorId,
  crearCita,
  actualizarCita,
  cancelarCita,
  obtenerEstadisticas,
};
