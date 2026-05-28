// src/middlewares/errorHandler.js
// Middleware global de manejo de errores
// Express lo llama automáticamente cuando se usa next(error)

const errorHandler = (err, req, res, next) => {
  console.error("❌ Error:", err.stack);

  // Error de ID de MongoDB con formato inválido
  if (err.name === "CastError") {
    return res.status(400).json({
      ok: false,
      mensaje: "El ID proporcionado no tiene un formato válido",
    });
  }

  // Error de campo duplicado (índice unique de MongoDB)
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      ok: false,
      mensaje: `Ya existe un registro con ese valor en el campo '${campo}'`,
    });
  }

  // Error genérico del servidor
  res.status(err.statusCode || 500).json({
    ok: false,
    mensaje: err.message || "Error interno del servidor",
  });
};

module.exports = errorHandler;
