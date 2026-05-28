// src/config/seed.js
// Script para poblar la base de datos con datos de ejemplo (mock data)
// Uso: npm run seed
// ⚠️  ADVERTENCIA: Este script ELIMINA los datos existentes antes de insertar

require("dotenv").config({ path: "../../.env" });
// Si ejecutas desde la raíz del proyecto, usa:
require("dotenv").config();

const mongoose = require("mongoose");
const Paciente = require("../models/Paciente");
const Medico = require("../models/Medico");
const Cita = require("../models/Cita");

// ─── Mock Data ──────────────────────────────────────────────────

const pacientesMock = [
  {
    nombre: "Carlos",
    apellido: "Rodríguez",
    cedula: "1090123456",
    fechaNacimiento: new Date("1985-03-15"),
    genero: "Masculino",
    telefono: "3001234567",
    email: "carlos.rodriguez@email.com",
    direccion: "Cra 45 # 78-12, Barranquilla",
    tipoSangre: "O+",
    alergias: ["Penicilina"],
  },
  {
    nombre: "María",
    apellido: "González",
    cedula: "1090234567",
    fechaNacimiento: new Date("1992-07-22"),
    genero: "Femenino",
    telefono: "3102345678",
    email: "maria.gonzalez@email.com",
    direccion: "Cll 72 # 43-21, Barranquilla",
    tipoSangre: "A+",
    alergias: [],
  },
  {
    nombre: "Juan",
    apellido: "Martínez",
    cedula: "1090345678",
    fechaNacimiento: new Date("1978-11-08"),
    genero: "Masculino",
    telefono: "3203456789",
    email: "juan.martinez@email.com",
    tipoSangre: "B+",
    alergias: ["Aspirina", "Ibuprofeno"],
  },
  {
    nombre: "Ana",
    apellido: "Pérez",
    cedula: "1090456789",
    fechaNacimiento: new Date("2001-04-30"),
    genero: "Femenino",
    telefono: "3004567890",
    email: "ana.perez@email.com",
    tipoSangre: "AB-",
    alergias: [],
  },
  {
    nombre: "Luis",
    apellido: "Hernández",
    cedula: "1090567890",
    fechaNacimiento: new Date("1965-09-17"),
    genero: "Masculino",
    telefono: "3105678901",
    email: "luis.hernandez@email.com",
    tipoSangre: "O-",
    alergias: ["Látex"],
  },
];

const medicosMock = [
  {
    nombre: "Andrea",
    apellido: "López",
    especialidad: "Cardiología",
    matriculaProfesional: "MP-COL-001",
    telefono: "3006789012",
    email: "a.lopez@clinica.com",
    diasAtencion: ["Lunes", "Miércoles", "Viernes"],
  },
  {
    nombre: "Roberto",
    apellido: "Silva",
    especialidad: "Medicina General",
    matriculaProfesional: "MP-COL-002",
    telefono: "3107890123",
    email: "r.silva@clinica.com",
    diasAtencion: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"],
  },
  {
    nombre: "Patricia",
    apellido: "Moreno",
    especialidad: "Pediatría",
    matriculaProfesional: "MP-COL-003",
    telefono: "3008901234",
    email: "p.moreno@clinica.com",
    diasAtencion: ["Martes", "Jueves", "Sábado"],
  },
  {
    nombre: "Diego",
    apellido: "Vargas",
    especialidad: "Dermatología",
    matriculaProfesional: "MP-COL-004",
    telefono: "3209012345",
    email: "d.vargas@clinica.com",
    diasAtencion: ["Lunes", "Miércoles", "Jueves"],
  },
];

// ─── Función principal ──────────────────────────────────────────

const seedDatabase = async () => {
  try {
    console.log("🌱 Iniciando carga de datos de ejemplo...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Conectado a MongoDB");

    // Limpiar colecciones existentes
    await Promise.all([Paciente.deleteMany({}), Medico.deleteMany({}), Cita.deleteMany({})]);
    console.log("🗑️  Colecciones limpiadas");

    // Insertar médicos y pacientes
    const medicos = await Medico.insertMany(medicosMock);
    const pacientes = await Paciente.insertMany(pacientesMock);
    console.log(`✅ ${medicos.length} médicos insertados`);
    console.log(`✅ ${pacientes.length} pacientes insertados`);

    // Crear citas usando los IDs recién generados
    const ahora = new Date();
    const citasMock = [
      {
        paciente: pacientes[0]._id,
        medico: medicos[0]._id,
        fechaHora: new Date(ahora.getTime() + 2 * 24 * 60 * 60 * 1000), // En 2 días
        motivo: "Dolor en el pecho y fatiga frecuente",
        estado: "Confirmada",
        duracionMinutos: 45,
      },
      {
        paciente: pacientes[1]._id,
        medico: medicos[1]._id,
        fechaHora: new Date(ahora.getTime() + 1 * 24 * 60 * 60 * 1000), // Mañana
        motivo: "Control anual y revisión de exámenes",
        estado: "Pendiente",
        duracionMinutos: 30,
      },
      {
        paciente: pacientes[2]._id,
        medico: medicos[0]._id,
        fechaHora: new Date(ahora.getTime() + 3 * 24 * 60 * 60 * 1000), // En 3 días
        motivo: "Seguimiento de hipertensión arterial",
        estado: "Pendiente",
        duracionMinutos: 30,
      },
      {
        paciente: pacientes[3]._id,
        medico: medicos[3]._id,
        fechaHora: new Date(ahora.getTime() - 1 * 24 * 60 * 60 * 1000), // Ayer (completada)
        motivo: "Revisión de erupción cutánea",
        estado: "Completada",
        diagnostico: "Dermatitis de contacto leve",
        tratamiento: "Crema con hidrocortisona 1% dos veces al día por 7 días",
        duracionMinutos: 30,
      },
      {
        paciente: pacientes[4]._id,
        medico: medicos[1]._id,
        fechaHora: new Date(ahora.getTime() + 5 * 24 * 60 * 60 * 1000), // En 5 días
        motivo: "Dolor de cabeza persistente y mareos",
        estado: "Pendiente",
        duracionMinutos: 30,
      },
    ];

    const citas = await Cita.insertMany(citasMock);
    console.log(`✅ ${citas.length} citas insertadas`);

    console.log("\n🎉 ¡Base de datos poblada exitosamente!");
    console.log("\n📋 IDs útiles para probar en Postman:");
    console.log(`   Paciente 1: ${pacientes[0]._id}`);
    console.log(`   Médico 1:   ${medicos[0]._id}`);
    console.log(`   Cita 1:     ${citas[0]._id}`);

  } catch (error) {
    console.error("❌ Error al poblar la BD:", error.message);
  } finally {
    await mongoose.connection.close();
    console.log("\n🔌 Conexión cerrada. Proceso finalizado.");
    process.exit(0);
  }
};

seedDatabase();
