/**
 * Configuración principal de la aplicación Express
 * 
 * Este archivo contiene:
 * - Configuración de middlewares de seguridad
 * - Configuración de CORS por entornos
 * - Configuración de logging
 * - Definición de rutas principales
 * - Manejo centralizado de errores
 */

import express, { Application } from "express"; 
import {isDevelopment } from "./config/env";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";

// Inicialización de la aplicación Express
const app: Application = express();

// =============================================================================
// CONFIGURACIÓN DE MIDDLEWARES
// =============================================================================

/**
 * Configuración de parseo del cuerpo de las peticiones
 * - JSON con límite de 10MB para archivos grandes
 * - URL-encoded para formularios web
 */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * Configuración de seguridad con Helmet
 * - Content Security Policy (CSP) para prevenir ataques XSS
 * - Headers de seguridad estándar
 * - Configuración adaptada para desarrollo y producción
 */
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],                    // Solo recursos del mismo origen
      styleSrc: ["'self'", "'unsafe-inline'"],  // Estilos inline permitidos
      scriptSrc: ["'self'"],                     // Solo scripts del mismo origen
      imgSrc: ["'self'", "data:", "https:"],    // Imágenes locales, data URIs y HTTPS
    },
  },
  crossOriginEmbedderPolicy: false, // Evita problemas con CORS en desarrollo
}));

/**
 * Configuración de logging de peticiones HTTP
 * - Solo se activa en modo desarrollo para evitar spam en producción
 * - Utiliza el formato 'dev' de Morgan para salida colorida y legible
 */
if (isDevelopment()) {
  app.use(morgan('dev')); // Formato colorido y legible para desarrollo
}

/**
 * Configuración de CORS (Cross-Origin Resource Sharing)
 * - Configuración diferenciada por entorno para mayor seguridad
 * - Desarrollo: Permite conexiones desde puertos comunes de desarrollo
 * - Producción: Solo permite dominios específicos configurados
 */
if (isDevelopment()) {
  // Desarrollo: Permite frontends locales (React, Vite, Angular)
  app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:4200'],
    credentials: true, // Permite envío de cookies y headers de autenticación
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-requested-with'],
  }));
} else {
  // Producción: Solo dominios autorizados desde variables de entorno
  app.use(cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') /*|| ['https://paginaweb.com']*/,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], // Sin OPTIONS en producción
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));
}

// =============================================================================
// CONFIGURACIÓN DE RUTAS
// =============================================================================

/**
 * Ruta de verificación de salud del servidor
 * - Endpoint: GET /health
 * - Propósito: Verificar que el servidor esté funcionando correctamente
 * - Útil para monitoreo y load balancers
 */
// Health check route


/**
 * Ruta raíz de la aplicación
 * - Endpoint: GET /
 * - Propósito: Página de bienvenida o información básica de la API
 */
// Root route

/**
 * Inicialización de módulos de la aplicación
 * - Aquí se cargan los controladores y servicios
 * - Se configuran las dependencias entre módulos
 */
// Initialize modules

/**
 * Rutas de la API REST
 * - Todas las rutas de la aplicación se registran aquí
 * - Organizadas por versión (ej: /api/v1/...)
 */
// API routes


// =============================================================================
// MANEJO CENTRALIZADO DE ERRORES
// =============================================================================

/**
 * Middleware de manejo de errores global
 * - Captura todos los errores no manejados
 * - Formatea respuestas de error consistentes
 * - Registra errores para debugging y monitoreo
 */


export default app;
