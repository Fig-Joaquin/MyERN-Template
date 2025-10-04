/**
 * Configuración y validación de variables de entorno
 * 
 * Este archivo:
 * - Carga variables de entorno desde el archivo .env
 * - Valida que todas las variables requeridas estén presentes
 * - Proporciona tipado seguro para las variables de entorno
 * - Ofrece funciones auxiliares para detectar el entorno de ejecución
 */

import dotenv from "dotenv";
import { z } from "zod";
import path from "path";

/**
 * Carga las variables de entorno desde el archivo .env
 * - Busca el archivo .env en la raíz del proyecto backend
 * - Se ejecuta automáticamente al importar este módulo
 */
dotenv.config({ path: path.resolve(__dirname, "../..", ".env") });

/**
 * Schema de validación usando Zod
 * - Define todas las variables de entorno requeridas y opcionales
 * - Establece valores por defecto cuando es apropiado
 * - Valida tipos y formatos de las variables
 * - Transforma strings a números cuando es necesario
 */
const envSchema = z.object({
  /**
   * Entorno de ejecución de Node.js
   * - development: Desarrollo local
   * - production: Entorno de producción
   * - test: Entorno de pruebas
   */
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  
  /**
   * Puerto del servidor HTTP
   * - Por defecto: 3000
   * - Se convierte automáticamente de string a número
   */
  PORT: z.string().default("3000").transform((val) => parseInt(val, 10)),
  
  /**
   * Configuración de la base de datos MySQL
   * - Todas son requeridas excepto DATABASE_URL
   * - MYSQL_PORT se convierte automáticamente a número
   */
  MYSQL_HOST: z.string().min(1, "MYSQL_HOST is required"),
  MYSQL_PORT: z.string().default("3306").transform((val) => parseInt(val, 10)),
  MYSQL_USER: z.string().min(1, "MYSQL_USER is required"),
  MYSQL_PASSWORD: z.string().min(1, "MYSQL_PASSWORD is required"),
  MYSQL_DATABASE: z.string().min(1, "MYSQL_DATABASE is required"),
  
  /**
   * URL completa de conexión a la base de datos (opcional)
   * - Alternativa a las configuraciones individuales de MySQL
   * - Útil para servicios en la nube como PlanetScale, Railway, etc.
   */
  DATABASE_URL: z.string().optional(),
  
  /**
   * Secreto para firmar tokens JWT (opcional)
   * - Debe tener al menos 32 caracteres para seguridad
   * - Requerido si se implementa autenticación JWT
   */
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters").optional(),
});

/**
 * Validación y parseo de las variables de entorno
 * - Valida que todas las variables requeridas estén presentes
 * - Aplica transformaciones y valores por defecto
 * - Lanza error descriptivo si falta alguna variable requerida
 */
export const env = envSchema.parse(process.env);

/**
 * Tipo TypeScript inferido del schema
 * - Proporciona autocompletado y verificación de tipos
 * - Garantiza que solo se usen variables de entorno válidas
 */
export type Env = z.infer<typeof envSchema>;

/**
 * Funciones auxiliares para detectar el entorno de ejecución
 * - Facilitan la configuración condicional por entorno
 * - Mejoran la legibilidad del código
 */
export const isProduction = () => env.NODE_ENV === "production";
export const isDevelopment = () => env.NODE_ENV === "development";
export const isTest = () => env.NODE_ENV === "test";

/**
 * Construye la URL completa de conexión a la base de datos
 * - Prioriza DATABASE_URL si está disponible
 * - Construye la URL desde variables individuales como fallback
 * - Útil para diferentes proveedores de base de datos
 * 
 * @returns URL de conexión a MySQL en formato estándar
 */
export const getDatabaseUrl = () => {
  // Si se proporciona una URL completa, úsala directamente
  if (env.DATABASE_URL) {
    return env.DATABASE_URL;
  }
  
  // Construir URL desde variables individuales
  return `mysql://${env.MYSQL_USER}:${env.MYSQL_PASSWORD}@${env.MYSQL_HOST}:${env.MYSQL_PORT}/${env.MYSQL_DATABASE}`;
};
