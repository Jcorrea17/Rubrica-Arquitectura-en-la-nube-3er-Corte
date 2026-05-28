// src/models/Paciente.js
// Esquema y modelo de Mongoose para la colección "pacientes"

const mongoose = require("mongoose");

const pacienteSchema = new mongoose.Schema(
  {
    // --- Datos Personales ---
    nombre: {
      type: String,
      required: [true, "El nombre del paciente es obligatorio"],
      trim: true,
      maxlength: [100, "El nombre no puede superar 100 caracteres"],
    },
    apellido: {
      type: String,
      required: [true, "El apellido del paciente es obligatorio"],
      trim: true,
      maxlength: [100, "El apellido no puede superar 100 caracteres"],
    },
    cedula: {
      type: String,
      required: [true, "La cédula es obligatoria"],
      unique: true,
      trim: true,
    },
    fechaNacimiento: {
      type: Date,
      required: [true, "La fecha de nacimiento es obligatoria"],
    },
    genero: {
      type: String,
      enum: ["Masculino", "Femenino", "Otro"],
      required: [true, "El género es obligatorio"],
    },

    // --- Datos de Contacto ---
    telefono: {
      type: String,
      required: [true, "El teléfono es obligatorio"],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, "El formato del email no es válido"],
    },
    direccion: {
      type: String,
      trim: true,
    },

    // --- Datos Médicos ---
    tipoSangre: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    alergias: {
      type: [String], // Array de alergias conocidas
      default: [],
    },
    activo: {
      type: Boolean,
      default: true, // Permite "eliminar" lógicamente sin borrar el registro
    },
  },
  {
    // Agrega automáticamente createdAt y updatedAt
    timestamps: true,
    // Devuelve __v limpio en las respuestas JSON
    versionKey: false,
  }
);

// Campo virtual: nombre completo (no se guarda en BD)
pacienteSchema.virtual("nombreCompleto").get(function () {
  return `${this.nombre} ${this.apellido}`;
});

module.exports = mongoose.model("Paciente", pacienteSchema);
