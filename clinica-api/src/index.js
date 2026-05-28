// src/index.js
// Punto de entrada principal de la aplicación
// Carga variables de entorno, conecta la BD y arranca el servidor

require("dotenv").config(); // Cargar .env ANTES de cualquier otro módulo
const app = require("./app");
const connectDB = require("./config/database");

const PORT = process.env.PORT || 3000;

// Conectar a MongoDB y luego iniciar el servidor
const iniciarServidor = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log("─────────────────────────────────────────");
    console.log(`🚀 Servidor corriendo en el puerto ${PORT}`);
    console.log(`🌐 URL local: http://localhost:${PORT}`);
    console.log(`📋 Entorno: ${process.env.NODE_ENV || "development"}`);
    console.log("─────────────────────────────────────────");
  });
};

iniciarServidor();
