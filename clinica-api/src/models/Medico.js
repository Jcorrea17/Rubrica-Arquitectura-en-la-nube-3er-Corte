// src/models/Medico.js
// Esquema y modelo de Mongoose para la colección "medicos"

const mongoose = require("mongoose");

const medicoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre del médico es obligatorio"],
      trim: true,
    },
    apellido: {
      type: String,
      required: [true, "El apellido del médico es obligatorio"],
      trim: true,
    },
    especialidad: {
      type: String,
      required: [true, "La especialidad es obligatoria"],
      enum: [
        "Medicina General",
        "Cardiología",
        "Dermatología",
        "Pediatría",
        "Neurología",
        "Ortopedia",
        "Ginecología",
        "Oftalmología",
        "Psiquiatría",
        "Oncología",
      ],
    },
    matriculaProfesional: {
      type: String,
      required: [true, "La matrícula profesional es obligatoria"],
      unique: true,
      trim: true,
    },
    telefono: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, "El formato del email no es válido"],
    },
    // Horario de atención: días de la semana disponibles
    diasAtencion: {
      type: [String],
      enum: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
      default: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"],
    },
    activo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("Medico", medicoSchema);
