/**
 * Configuración de la base de datos con TypeORM
 * 
 * Este archivo configura:
 * - Conexión a MySQL usando variables de entorno
 * - Configuraciones específicas por entorno (desarrollo/producción)
 * - Configuración de entidades, migraciones y logging
 * - Parámetros de optimización para MySQL
 */

import "reflect-metadata";
import { DataSource } from "typeorm";
import { env, isProduction, isDevelopment } from "./env";

/**
 * Importar todas las entidades de la base de datos
 * Aquí se deben importar todos los modelos/entidades de la aplicación
 */
import { User, Person, Professional, ContactMethod } from '../entities';


/**
 * Configuración principal de TypeORM DataSource
 * - Utiliza variables de entorno para la conexión
 * - Configuración adaptada según el entorno de ejecución
 */
export const AppDataSource = new DataSource({
  // Tipo de base de datos
  type: "mysql",
  
  // Configuración de conexión desde variables de entorno
  host: env.MYSQL_HOST,
  port: env.MYSQL_PORT,
  username: env.MYSQL_USER,
  password: env.MYSQL_PASSWORD,
  database: env.MYSQL_DATABASE,
  
  /**
   * Configuración específica por entorno
   * - synchronize: Sincroniza automáticamente el esquema (SOLO en desarrollo)
   * - logging: Habilita logs de consultas SQL (SOLO en desarrollo)
   * 
   * ! IMPORTANTE: synchronize NUNCA debe estar en true en producción
   */
  synchronize: !isProduction(), // Solo en desarrollo - ¡PELIGROSO en producción!
  logging: isDevelopment(),     // Solo en desarrollo para debug
  
  /**
   * Entidades de la base de datos
   * Aquí se registran todos los modelos/entidades
   */
  entities: [User, Person, Professional, ContactMethod],

  /**
   * Sistema de migraciones
   * - Permite versionar cambios en la base de datos
   * - Esencial para actualizaciones seguras en producción
   */
  migrations: ["src/database/migrations/**/*.ts"],
  
  /**
   * Configuración del pool de conexiones
   * - connectionLimit: Máximo 10 conexiones simultáneas
   * - Optimiza el rendimiento y evita saturar la base de datos
   */
  extra: {
    connectionLimit: 10,
  },
  
  /**
   * Configuraciones específicas para MySQL
   * - charset: UTF-8 con soporte completo para emojis y caracteres especiales
   * - timezone: UTC para consistencia en fechas/horas globales
   */
  charset: "utf8mb4",
  timezone: "Z", // UTC
});
