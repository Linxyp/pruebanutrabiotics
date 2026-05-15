# 🏥 Sistema de Prescripciones Médicas - Nutrabiotics

Prueba técnica Full-Stack desarrollada como un MVP funcional para la gestión de recetas médicas digitales.

El sistema permite administrar prescripciones médicas mediante tres roles principales:

- 👨‍⚕️ Médico
- 🧑‍💼 Administrador
- 🧑 Paciente

---

# 🛠️ Stack Tecnológico

## Backend
- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT Authentication
- RBAC (Role Based Access Control)
- PDFKit

## Frontend
- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- Recharts

---

# 🏗️ Arquitectura del Proyecto

```text
nutrabiotics-main/
│
├── backend/
│   ├── src/
│   ├── prisma/
│   ├── package.json
│   └── ...
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── package.json
│   └── ...
│
└── README.md
✨ Funcionalidades Principales
👨‍⚕️ Médico
Crear prescripciones médicas
Agregar múltiples medicamentos manualmente
Generar recetas digitales en PDF
🧑 Paciente
Visualizar historial de recetas
Descargar recetas en PDF
Marcar recetas como consumidas
🧑‍💼 Administrador
Dashboard administrativo
Métricas generales del sistema
Filtros por fecha
Gráficos de actividad
🔐 Seguridad
Autenticación mediante JWT
Protección de rutas con Guards
Control de acceso basado en roles (RBAC)
Validación de datos con DTOs y class-validator
🚀 Cómo Ejecutar el Proyecto
📋 Requisitos Previos

Antes de comenzar asegúrate de tener instalado:

Node.js 18 o superior
Docker Desktop
Git

⚠️ IMPORTANTE:

Docker Desktop debe estar ABIERTO y ACTIVO antes de iniciar el proyecto.

Verifica que Docker esté corriendo correctamente y que aparezca:

Engine running

en la parte inferior izquierda de Docker Desktop.

Sin Docker activo, PostgreSQL no funcionará y el proyecto no podrá ejecutarse correctamente.

1️⃣ Clonar el Repositorio
git clone <URL-DE-TU-REPOSITORIO>
cd nutrabiotics-main
2️⃣ Levantar PostgreSQL con Docker

Desde la raíz del proyecto ejecutar:

docker compose up -d

Esto levantará automáticamente:

PostgreSQL
Contenedores necesarios para el proyecto

Para verificar que el contenedor está funcionando:

docker ps
3️⃣ Instalar Dependencias
Backend
cd backend
npm install
Frontend
cd ../frontend
npm install
cd ..
4️⃣ Configurar Variables de Entorno
Backend

Crear el archivo:

backend/.env

Contenido:

DATABASE_URL="postgresql://admin:adminpassword@localhost:5432/nutrabiotics?schema=public"
JWT_SECRET="your_jwt_secret"
Frontend

Crear el archivo:

frontend/.env.local

Contenido:

NEXT_PUBLIC_API_URL="http://localhost:3001"
5️⃣ Configurar Base de Datos

Entrar al backend:

cd backend

Ejecutar migraciones:

npx prisma migrate reset --force

Ejecutar seed de datos iniciales:

npx ts-node prisma/seed.ts
6️⃣ Levantar el Proyecto
Terminal 1 — Backend
cd backend
npm run start:dev
Terminal 2 — Frontend
cd frontend
npm run dev
🌐 Acceso al Sistema

Abrir en el navegador:

http://localhost:3001/login

Si el puerto 3000 está ocupado, Next.js utilizará automáticamente otro puerto disponible.

🔑 Credenciales de Prueba
Rol	Correo	Contraseña
Administrador	admin@test.com	123456
Médico	medico@test.com	123456
Paciente	paciente@test.com	123456
📡 Endpoints Principales
Autenticación
POST /auth/login
Prescripciones
GET /prescriptions
POST /prescriptions
PATCH /prescriptions/:id/consume
📄 Generación de PDF

Las recetas médicas pueden descargarse en formato PDF generado dinámicamente desde el backend utilizando PDFKit.

📊 Dashboard Administrativo

El administrador cuenta con:

Métricas generales
Filtros por fechas
Visualización de actividad
Gráficos interactivos con Recharts
📌 Decisiones Técnicas
Prisma ORM fue utilizado por su tipado fuerte y facilidad de migraciones.
Next.js App Router permite una estructura moderna y escalable.
NestJS facilita la arquitectura modular y mantenible.
JWT permite autenticación stateless.
PDFKit fue utilizado para generar recetas médicas dinámicas.
Docker permite una configuración rápida y consistente del entorno de desarrollo.
🐳 Docker

El proyecto utiliza Docker para ejecutar PostgreSQL localmente.

Verificar que Docker Desktop esté activo antes de ejecutar:

docker compose up -d

Para detener los contenedores:

docker compose down
🧪 Estado del Proyecto

✅ MVP funcional completo

Incluye:

Backend API
Frontend responsive
Autenticación
Roles
Dashboard
PDFs
Base de datos relacional
Docker
PostgreSQL