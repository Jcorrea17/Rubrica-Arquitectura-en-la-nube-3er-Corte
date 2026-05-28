// src/config/database.js
// Módulo de conexión a MongoDB usando Mongoose

const mongoose = require("mongoose");

/**
 * Establece la conexión con MongoDB Atlas (o local).
 * Se llama una sola vez al iniciar el servidor.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error al conectar a MongoDB: ${error.message}`);
    // Terminar el proceso si no hay conexión a la BD
    process.exit(1);
  }
};

module.exports = connectDB;
