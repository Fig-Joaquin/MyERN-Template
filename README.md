# 🚀 MyERN Backend Template

## 📋 Descripción

**MyERN Backend Template** es un template robusto y listo para producción para desarrollar APIs REST con Node.js, Express, TypeScript y MySQL.

### ¿Qué significa MyERN?

**MyERN** es un acrónimo que representa:
- **M**ySQL - Base de datos relacional
- **E**xpress - Framework web para Node.js
- **R**eact (frontend opcional) - Biblioteca para interfaces de usuario
- **N**ode.js - Entorno de ejecución de JavaScript

## 🎯 Dirigido a

Este template está dirigido a:

- **Desarrolladores Full Stack** que necesiten un backend sólido y escalable
- **Equipos de desarrollo** que busquen un punto de partida estructurado
- **Startups y empresas** que requieran APIs REST robustas
- **Estudiantes y profesores** para proyectos educativos de desarrollo web
- **Desarrolladores freelance** que necesiten acelerar el desarrollo de proyectos

## ✨ Características Principales

### 🔧 Stack Tecnológico
- **Node.js** - Entorno de ejecución JavaScript
- **TypeScript** - Tipado estático para JavaScript
- **Express.js** - Framework web minimalista y flexible
- **TypeORM** - ORM avanzado para TypeScript y JavaScript
- **MySQL** - Base de datos relacional robusta
- **Docker** - Contenedorización para desarrollo y producción
- **JWT** - Autenticación con JSON Web Tokens
- **Bcrypt** - Hash seguro de contraseñas
- **Zod** - Validación de esquemas y datos

### � Autenticación y Seguridad
- ✅ **Sistema JWT completo** - Autenticación basada en tokens
- ✅ **Hash de contraseñas** - Bcrypt con salt rounds automático
- ✅ **Middleware de autenticación** - Protección de rutas
- ✅ **Validación de datos** - Zod para entrada segura
- ✅ **Helmet.js** - Headers de seguridad HTTP
- ✅ **CORS** configurado por entornos
- ✅ **Content Security Policy (CSP)**
- ✅ **Prevención SQL Injection** - TypeORM parametrizado

### 👥 Gestión de Usuarios
- ✅ **Registro de usuarios** - Con validación completa
- ✅ **Login/Logout** - Autenticación JWT
- ✅ **Perfiles de usuario** - CRUD completo
- ✅ **Estados de usuario** - Activo, Inactivo, Suspendido, Pendiente
- ✅ **Relación Person-User** - Datos personales separados
- ✅ **Soft delete** - Eliminación lógica de usuarios

### 🏗️ Arquitectura Limpia
- ✅ **Separación de responsabilidades** - Controllers, Services, Middlewares
- ✅ **Repository Pattern** - Acceso a datos abstracto
- ✅ **DTO Pattern** - Validación y transferencia de datos
- ✅ **Respuestas estandarizadas** - API consistente
- ✅ **Manejo centralizado de errores**
- ✅ **Código documentado** - JSDoc en español

### 🔧 Desarrollo y Productividad
- **Hot Reload** con ts-node-dev para desarrollo
- **Logging estructurado** con Morgan
- **Variables de entorno** validadas y tipadas
- **Configuración por entornos** (desarrollo/producción/test)
- **Docker Compose** para base de datos local
- **TypeScript estricto** - Máxima seguridad de tipos
- **Documentación completa** - README, API docs, Implementation summary

### 📁 Arquitectura y Estructura
```
backend/
├── src/
│   ├── app.ts                 # Configuración de Express
│   ├── server.ts              # Punto de entrada del servidor
│   ├── config/
│   │   ├── database.ts        # Configuración de TypeORM
│   │   └── env.ts             # Variables de entorno
│   ├── entities/
│   │   ├── Person.ts          # Modelo de Person
│   │   ├── User.ts            # Modelo de User con auth
│   │   └── index.ts
│   ├── dto/
│   │   ├── auth.dto.ts        # DTOs y validaciones
│   │   └── index.ts
│   ├── services/
│   │   ├── AuthService.ts     # Lógica de auth
│   │   ├── UserService.ts     # Lógica de users
│   │   └── index.ts
│   ├── controllers/
│   │   ├── AuthController.ts  # Controlador de auth
│   │   ├── UserController.ts  # Controlador de users
│   │   └── index.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts # Middleware JWT
│   │   ├── validation.middleware.ts
│   │   └── index.ts
│   ├── routes/
│   │   ├── auth.routes.ts     # Rutas de auth
│   │   ├── user.routes.ts     # Rutas de users
│   │   └── index.ts
│   ├── utils/
│   │   ├── constants.ts       # Constantes
│   │   ├── response.helper.ts # Helpers de respuesta
│   │   └── index.ts
│   └── types/
│       ├── auth.types.ts      # Tipos de auth
│       ├── api.types.ts       # Tipos de API
│       ├── express.d.ts       # Extensión Express
│       └── index.ts
├── docker-compose.yml         # MySQL en Docker
├── package.json
├── tsconfig.json
├── API_DOCUMENTATION.md       # 📘 Documentación de endpoints
└── IMPLEMENTATION_SUMMARY.md  # ✅ Resumen de implementación
```

### 🌟 Características Técnicas Avanzadas
- **Tipado completo** con TypeScript
- **Validación robusta** de datos de entrada
- **Pool de conexiones** optimizado para MySQL
- **Manejo centralizado de errores**
- **Configuración de timezone UTC**
- **Charset UTF-8 completo** (utf8mb4)
- **Healthcheck** para contenedores Docker

## 🚀 Cómo Iniciarlo

### 📋 Prerrequisitos

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **Docker** y **Docker Compose** (opcional, para base de datos local)
- **MySQL** >= 8.0 (si no usas Docker)

### 🔧 Instalación Rápida

1. **Clona el repositorio**
   ```bash
   git clone https://github.com/fig-joaquin/MyERN-Template.git
   cd myern-backend-template
   ```

2. **Navega al directorio backend**
   ```bash
   cd backend
   ```

3. **Instala las dependencias**
   ```bash
   npm install
   ```

   Edita el archivo `.env` con tus configuraciones:
   ```env
   NODE_ENV=development
   PORT=3000
   
   # Base de datos MySQL
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   MYSQL_USER=mysql
   MYSQL_PASSWORD=password
   MYSQL_DATABASE=mysql_db
   MYSQL_ROOT_PASSWORD=rootpassword
   
   # JWT (opcional)
   JWT_SECRET=tu_secreto_jwt_muy_seguro_de_al_menos_32_caracteres
   ```

4. **Inicia la base de datos (con Docker)**
   ```bash
   docker-compose up -d
   ```

5. **Ejecuta el servidor en modo desarrollo**
   ```bash
   npm run dev
   ```

6. **Verifica que funciona**
   ```bash
   curl http://localhost:3000/health
   ```

### 🎯 Endpoints Disponibles

#### **Públicos**
```
GET    /health              - Health check del servidor
GET    /                    - Información de la API
POST   /api/auth/register   - Registro de nuevos usuarios
POST   /api/auth/login      - Login y obtención de JWT
```

#### **Protegidos (requieren token JWT)**
```
GET    /api/auth/me         - Obtener perfil del usuario autenticado
GET    /api/users           - Listar todos los usuarios activos
GET    /api/users/me        - Obtener mi perfil completo
PATCH  /api/users/me        - Actualizar mi información personal
GET    /api/users/:id       - Obtener usuario por ID
```

📘 **Documentación completa de endpoints**: Ver [API_DOCUMENTATION.md](backend/API_DOCUMENTATION.md)

### � Scripts Disponibles

```bash
# Desarrollo con hot reload
npm run dev

# Compilar TypeScript
npm run build

# Producción (compila y ejecuta)
npm run start
```

### 🗄️ Configuración de Base de Datos

#### Opción 1: Docker (Recomendada)
```bash
# Iniciar MySQL en Docker
docker-compose up -d

# Verificar que esté funcionando
docker-compose ps
```
### 🌐 Ejemplos de Uso

#### **Registro de Usuario**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "names": "Juan",
    "surnames": "Pérez García",
    "professionalId": 123456789,
    "email": "juan@example.com",
    "password": "Password123",
    "confirmPassword": "Password123"
  }'
```

#### **Login**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "password": "Password123"
  }'
```

#### **Obtener Perfil (requiere token)**
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <tu_token_jwt>"
```

#### **Actualizar Perfil**
```bash
curl -X PATCH http://localhost:3000/api/users/me \
  -H "Authorization: Bearer <tu_token_jwt>" \
  -H "Content-Type: application/json" \
  -d '{
    "names": "Juan Carlos",
    "surnames": "Pérez Gómez"
  }'
```

📘 **Más ejemplos y documentación completa**: Ver [API_DOCUMENTATION.md](backend/API_DOCUMENTATION.md)

### 🌐 Endpoints Disponibles

Una vez iniciado el servidor, tendrás acceso a:

- **Health Check**: `GET http://localhost:3000/health`
- **API Base**: `http://localhost:3000/api`
- **Auth**: `http://localhost:3000/api/auth/*`
- **Users**: `http://localhost:3000/api/users/*`

## 🛠️ Desarrollo y Personalización

### 📝 Agregando Entidades

1. Crea tu entidad en `src/entities/`:
   ```typescript
   // src/entities/User.ts
   import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

   @Entity()
   export class User {
     @PrimaryGeneratedColumn()
     id: number;

     @Column()
     name: string;

     @Column()
     email: string;
   }
   ```

2. Registra la entidad en `src/config/database.ts`:
   ```typescript
   import { User } from '../entities/User';

   // En el DataSource
   entities: [User],
   ```

### 🔄 Migraciones

```bash
# Generar migración
npx typeorm migration:generate -d src/config/database.ts src/migrations/MigracionName

# Ejecutar migraciones
npx typeorm migration:run -d src/config/database.ts
```

### 📋 Guidelines de Contribución

- Seguir las convenciones de código TypeScript
- Incluir tests para nuevas funcionalidades
- Actualizar la documentación
- Usar commits descriptivos
