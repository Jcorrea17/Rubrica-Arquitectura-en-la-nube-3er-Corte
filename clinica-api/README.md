# 🏥 Clínica API — Sistema de Gestión de Citas Médicas

API REST desarrollada con **Node.js + Express + MongoDB** para gestionar pacientes, médicos y citas médicas. Proyecto universitario — Stack: Node.js · Express · Mongoose · MongoDB Atlas.

---

## 📋 Tabla de Contenidos

1. [El Problema](#1-el-problema)
2. [La Solución](#2-la-solución)
3. [Arquitectura del Proyecto](#3-arquitectura-del-proyecto)
4. [Modelo de Datos](#4-modelo-de-datos)
5. [Endpoints de la API](#5-endpoints-de-la-api)
6. [Instalación y Ejecución Local](#6-instalación-y-ejecución-local)
7. [Configuración de MongoDB Atlas](#7-configuración-de-mongodb-atlas)
8. [Despliegue en la Web (Render)](#8-despliegue-en-la-web-render)
9. [Guión del Video Explicativo](#9-guión-del-video-explicativo)

---

## 1. El Problema

Las clínicas y centros médicos pequeños y medianos en Colombia gestionan sus citas **en papel o en hojas de Excel**, lo que genera:

- ❌ Citas duplicadas para el mismo médico en el mismo horario
- ❌ Pérdida del historial de pacientes
- ❌ Imposibilidad de saber en tiempo real la disponibilidad de un médico
- ❌ Sin acceso remoto a la información

**Impacto real:** Un paciente llega a su cita y el médico ya tiene otra persona agendada. El personal tiene que llamar a cada paciente manualmente para confirmar.

---

## 2. La Solución

Una **API REST** centralizada que permite a cualquier sistema (aplicación web, app móvil, software de escritorio) gestionar citas médicas con:

- ✅ Registro de pacientes y médicos
- ✅ Agendamiento de citas con **validación de traslape de horarios**
- ✅ Seguimiento de estados: Pendiente → Confirmada → Completada
- ✅ Registro de diagnósticos y tratamientos post-consulta
- ✅ Dashboard de estadísticas en tiempo real

---

## 3. Arquitectura del Proyecto

```
clinica-api/
├── src/
│   ├── config/
│   │   ├── database.js       # Conexión a MongoDB
│   │   └── seed.js           # Script de datos de ejemplo
│   ├── models/
│   │   ├── Paciente.js       # Esquema de pacientes
│   │   ├── Medico.js         # Esquema de médicos
│   │   └── Cita.js           # Esquema de citas (relaciona paciente+médico)
│   ├── controllers/
│   │   ├── pacientesController.js
│   │   ├── medicosController.js
│   │   └── citasController.js
│   ├── routes/
│   │   ├── pacientesRoutes.js
│   │   ├── medicosRoutes.js
│   │   └── citasRoutes.js
│   ├── middlewares/
│   │   └── errorHandler.js   # Manejo global de errores
│   ├── app.js                # Configuración de Express
│   └── index.js              # Punto de entrada
├── .env.example              # Plantilla de variables de entorno
├── .gitignore
├── package.json
└── README.md
```

**Patrón usado:** MVC (Modelo - Vista - Controlador), adaptado para APIs (sin Vista).

---

## 4. Modelo de Datos

### Colección: `pacientes`
| Campo           | Tipo     | Requerido | Descripción                     |
|-----------------|----------|-----------|---------------------------------|
| nombre          | String   | ✅        | Nombre del paciente             |
| apellido        | String   | ✅        | Apellido del paciente           |
| cedula          | String   | ✅ Único  | Documento de identidad          |
| fechaNacimiento | Date     | ✅        | Fecha de nacimiento             |
| genero          | String   | ✅        | Masculino / Femenino / Otro     |
| telefono        | String   | ✅        | Número de contacto              |
| email           | String   | ❌        | Correo electrónico              |
| tipoSangre      | String   | ❌        | A+, A-, B+, B-, AB+, AB-, O+, O- |
| alergias        | [String] | ❌        | Lista de alergias conocidas     |
| activo          | Boolean  | auto      | Para eliminación lógica         |

### Colección: `medicos`
| Campo               | Tipo     | Requerido | Descripción                  |
|---------------------|----------|-----------|------------------------------|
| nombre              | String   | ✅        |                              |
| apellido            | String   | ✅        |                              |
| especialidad        | String   | ✅        | Enum de especialidades       |
| matriculaProfesional| String   | ✅ Único  | Número de matrícula          |
| diasAtencion        | [String] | auto      | Días hábiles del médico      |
| activo              | Boolean  | auto      | Para eliminación lógica      |

### Colección: `citas`
| Campo          | Tipo     | Requerido | Descripción                              |
|----------------|----------|-----------|------------------------------------------|
| paciente       | ObjectId | ✅        | Referencia a `pacientes`                 |
| medico         | ObjectId | ✅        | Referencia a `medicos`                   |
| fechaHora      | Date     | ✅        | Fecha y hora de la cita                  |
| motivo         | String   | ✅        | Razón de la consulta                     |
| estado         | String   | auto      | Pendiente/Confirmada/En Curso/Completada/Cancelada |
| diagnostico    | String   | ❌        | Se llena post-consulta                   |
| tratamiento    | String   | ❌        | Se llena post-consulta                   |
| duracionMinutos| Number   | auto      | Duración estimada (default: 30 min)      |

---

## 5. Endpoints de la API

### 🔵 Pacientes — `/api/pacientes`

| Método | Ruta                    | Descripción                        |
|--------|-------------------------|------------------------------------|
| GET    | `/api/pacientes`        | Listar todos los pacientes         |
| GET    | `/api/pacientes?buscar=carlos` | Buscar por nombre o cédula  |
| GET    | `/api/pacientes/:id`    | Obtener un paciente por ID         |
| POST   | `/api/pacientes`        | Crear un nuevo paciente            |
| PUT    | `/api/pacientes/:id`    | Actualizar datos de un paciente    |
| DELETE | `/api/pacientes/:id`    | Eliminar (lógico) un paciente      |

**Ejemplo — Crear paciente (POST):**
```json
{
  "nombre": "Laura",
  "apellido": "Torres",
  "cedula": "1090999888",
  "fechaNacimiento": "1995-08-20",
  "genero": "Femenino",
  "telefono": "3001112233",
  "email": "laura.torres@email.com",
  "tipoSangre": "A+",
  "alergias": ["Penicilina"]
}
```

---

### 🟢 Médicos — `/api/medicos`

| Método | Ruta                          | Descripción                        |
|--------|-------------------------------|------------------------------------|
| GET    | `/api/medicos`                | Listar todos los médicos           |
| GET    | `/api/medicos?especialidad=Cardiología` | Filtrar por especialidad |
| GET    | `/api/medicos/:id`            | Obtener un médico por ID           |
| POST   | `/api/medicos`                | Registrar un nuevo médico          |
| PUT    | `/api/medicos/:id`            | Actualizar datos de un médico      |
| DELETE | `/api/medicos/:id`            | Eliminar (lógico) un médico        |

**Especialidades disponibles:** Medicina General, Cardiología, Dermatología, Pediatría, Neurología, Ortopedia, Ginecología, Oftalmología, Psiquiatría, Oncología

---

### 🟡 Citas — `/api/citas`

| Método | Ruta                     | Descripción                              |
|--------|--------------------------|------------------------------------------|
| GET    | `/api/citas`             | Listar todas las citas                   |
| GET    | `/api/citas?estado=Pendiente` | Filtrar por estado                  |
| GET    | `/api/citas?fecha=2024-12-15` | Filtrar por fecha                   |
| GET    | `/api/citas/estadisticas`| Dashboard de estadísticas               |
| GET    | `/api/citas/:id`         | Obtener una cita por ID                  |
| POST   | `/api/citas`             | Agendar una nueva cita                   |
| PUT    | `/api/citas/:id`         | Actualizar estado/diagnóstico de una cita|
| DELETE | `/api/citas/:id`         | Cancelar una cita                        |

**Ejemplo — Agendar cita (POST):**
```json
{
  "paciente": "664abc123def456ghi789jkl",
  "medico": "664xyz789abc123def456ghi",
  "fechaHora": "2025-12-20T10:00:00.000Z",
  "motivo": "Dolor de pecho y falta de aire al caminar",
  "duracionMinutos": 45
}
```

**Ejemplo — Completar cita con diagnóstico (PUT):**
```json
{
  "estado": "Completada",
  "diagnostico": "Hipertensión arterial grado 1",
  "tratamiento": "Losartán 50mg una vez al día. Dieta baja en sodio. Control en 30 días."
}
```

---

## 6. Instalación y Ejecución Local

### Requisitos previos
- Node.js v18 o superior → [nodejs.org](https://nodejs.org)
- Una cuenta en MongoDB Atlas (gratis) → [mongodb.com/atlas](https://www.mongodb.com/atlas)
- Git → [git-scm.com](https://git-scm.com)

### Paso a paso

**1. Clonar o descargar el proyecto**
```bash
# Si está en GitHub:
git clone https://github.com/tu-usuario/clinica-api.git
cd clinica-api

# O simplemente abre la carpeta en VS Code
```

**2. Instalar dependencias**
```bash
npm install
```

**3. Configurar variables de entorno**
```bash
# Copiar la plantilla
cp .env.example .env

# Abrir .env en VS Code y completar con tus datos:
# MONGODB_URI=mongodb+srv://USUARIO:CONTRASEÑA@cluster0.xxxxx.mongodb.net/clinica_db?...
```

**4. Cargar datos de ejemplo (opcional pero recomendado)**
```bash
npm run seed
```

**5. Iniciar el servidor**
```bash
# Modo desarrollo (reinicia automáticamente con cada cambio)
npm run dev

# Modo producción
npm start
```

**6. Verificar que funciona**

Abrir en el navegador: `http://localhost:3000`

Deberías ver:
```json
{
  "ok": true,
  "mensaje": "🏥 Clínica API - Sistema de Gestión de Citas Médicas",
  "version": "1.0.0"
}
```

---

## 7. Configuración de MongoDB Atlas

1. Ir a [cloud.mongodb.com](https://cloud.mongodb.com) y crear cuenta gratuita
2. Crear un **nuevo clúster** (elegir la opción gratuita M0)
3. En **Database Access** → Crear usuario con contraseña
4. En **Network Access** → Add IP Address → `0.0.0.0/0` (permite acceso desde cualquier IP)
5. En el clúster → **Connect** → **Connect your application** → Copiar la URI
6. Pegar la URI en tu archivo `.env`, reemplazando `<password>` con tu contraseña real

---

## 8. Despliegue en la Web (Render)

**Render** es gratuito para proyectos de demostración y perfecto para el video.

### Pasos:

**1. Subir el código a GitHub**
```bash
git init
git add .
git commit -m "feat: API clínica médica completa"
git remote add origin https://github.com/tu-usuario/clinica-api.git
git push -u origin main
```

**2. Crear servicio en Render**
1. Ir a [render.com](https://render.com) y crear cuenta gratuita
2. **New** → **Web Service**
3. Conectar tu repositorio de GitHub
4. Configurar:
   - **Name:** clinica-api
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`

**3. Agregar variables de entorno en Render**
- En el dashboard del servicio → **Environment**
- Agregar: `MONGODB_URI` con tu cadena de Atlas
- Agregar: `NODE_ENV` = `production`

**4. Desplegar**
- Click en **Deploy** y esperar ~2 minutos
- Tu API quedará pública en: `https://clinica-api.onrender.com`

> 💡 **Tip:** Guarda esta URL pública para mostrarla en el video.

---

## 9. Guión del Video Explicativo

### ⏱️ Duración sugerida: 8-12 minutos

---

**[0:00 - 1:00] INTRODUCCIÓN — El Problema**
> Hablar frente a cámara o con presentación de diapositivas
- "El 60% de las clínicas medianas en Colombia aún gestionan citas en papel o Excel"
- Mostrar brevemente el problema: citas duplicadas, sin historial, sin disponibilidad en tiempo real
- "Desarrollamos una API REST que resuelve esto"

---

**[1:00 - 2:00] ARQUITECTURA — Qué construimos**
> Abrir VS Code y mostrar la estructura de carpetas
- Explicar brevemente: Models → Controllers → Routes
- Mencionar las 3 colecciones: Pacientes, Médicos, Citas
- Mostrar el archivo `Cita.js` y señalar las referencias a Paciente y Médico

---

**[2:00 - 3:00] BASE DE DATOS — MongoDB Atlas**
> Abrir el navegador en cloud.mongodb.com
- Mostrar el clúster creado
- Mostrar las colecciones con los datos del seed
- Señalar un documento de Cita y mostrar cómo referencia al Paciente

---

**[3:00 - 7:30] DEMO DE ENDPOINTS — Postman o Thunder Client**

Abrir Postman y ejecutar cada request mostrando el resultado:

1. `GET /` → Health check, mostrar que la API responde
2. `GET /api/pacientes` → Mostrar lista de pacientes del seed
3. `POST /api/pacientes` → Crear un paciente nuevo en vivo
4. `GET /api/medicos?especialidad=Cardiología` → Filtro por especialidad
5. `POST /api/citas` → Agendar una cita nueva (usar IDs del seed)
6. `POST /api/citas` (repetir mismo horario) → **Mostrar el error de traslape** ⭐
7. `PUT /api/citas/:id` → Actualizar estado a "Completada" + agregar diagnóstico
8. `GET /api/citas/estadisticas` → Mostrar el dashboard
9. `DELETE /api/pacientes/:id` → Mostrar eliminación lógica

---

**[7:30 - 9:00] API EN LA WEB — Render**
> Abrir el navegador con la URL pública de Render
- Mostrar `https://clinica-api.onrender.com` funcionando
- Repetir uno o dos requests en Postman pero apuntando a la URL pública (no localhost)
- "La API ya está desplegada y es accesible desde cualquier lugar del mundo"

---

**[9:00 - 10:00] CONCLUSIÓN**
- Recapitular el problema y cómo la API lo resuelve
- Mencionar el stack: Node.js, Express, MongoDB Atlas, Render
- "Esta API puede conectarse a cualquier frontend: React, Vue, una app móvil..."
- Agradecer y cerrar

---

## Tecnologías Usadas

| Tecnología | Versión | Propósito |
|-----------|---------|-----------|
| Node.js | 18+ | Runtime de JavaScript en el servidor |
| Express | 4.19 | Framework para crear la API REST |
| Mongoose | 8.4 | ODM para modelar los datos en MongoDB |
| MongoDB Atlas | Cloud | Base de datos NoSQL en la nube |
| Morgan | 1.10 | Logger de peticiones HTTP |
| CORS | 2.8 | Permite peticiones desde otros dominios |
| Dotenv | 16.4 | Gestión de variables de entorno |
| Nodemon | 3.1 | Reinicio automático en desarrollo |

---

*Proyecto desarrollado para la Universidad del Caribe — Arquitectura y Gestión de Proyectos de Infraestructura*
