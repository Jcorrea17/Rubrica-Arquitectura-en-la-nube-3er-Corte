// src/models/Cita.js
// Esquema y modelo de Mongoose para la colección "citas"
// Es el modelo central que relaciona Pacientes con Médicos

const mongoose = require("mongoose");

const citaSchema = new mongoose.Schema(
  {
    // --- Referencias (relaciones) ---
    paciente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paciente", // Referencia al modelo Paciente
      required: [true, "El paciente es obligatorio"],
    },
    medico: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medico", // Referencia al modelo Medico
      required: [true, "El médico es obligatorio"],
    },

    // --- Datos de la Cita ---
    fechaHora: {
      type: Date,
      required: [true, "La fecha y hora de la cita son obligatorias"],
    },
    motivo: {
      type: String,
      required: [true, "El motivo de la consulta es obligatorio"],
      trim: true,
      maxlength: [300, "El motivo no puede superar 300 caracteres"],
    },
    estado: {
      type: String,
      enum: ["Pendiente", "Confirmada", "En Curso", "Completada", "Cancelada"],
      default: "Pendiente",
    },

    // --- Datos post-consulta (se llenan después de la cita) ---
    diagnostico: {
      type: String,
      trim: true,
      default: null,
    },
    tratamiento: {
      type: String,
      trim: true,
      default: null,
    },
    notasMedicas: {
      type: String,
      trim: true,
      default: null,
    },

    // Duración estimada en minutos
    duracionMinutos: {
      type: Number,
      default: 30,
      min: [15, "La duración mínima es 15 minutos"],
      max: [120, "La duración máxima es 120 minutos"],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Índice compuesto: evitar que el mismo médico tenga dos citas al mismo tiempo
citaSchema.index({ medico: 1, fechaHora: 1 }, { unique: true });

module.exports = mongoose.model("Cita", citaSchema);
