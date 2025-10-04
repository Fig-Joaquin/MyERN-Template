/**
 * Archivo principal del servidor - Punto de entrada de la aplicación
 * 
 * Este archivo se encarga de:
 * - Inicializar la conexión a la base de datos
 * - Arrancar el servidor Express
 * - Manejar errores de conexión
 */

import { AppDataSource } from "./config/database";
import app from "./app";

// Configuración del puerto del servidor (por defecto 3000)
const PORT = process.env.PORT || 3000;
const database = process.env.MYSQL_DATABASE;

/**
 * Inicialización del servidor
 * 
 * 1. Se conecta a la base de datos usando TypeORM
 * 2. Si la conexión es exitosa, inicia el servidor Express
 * 3. Si hay errores, los registra en consola
 */
AppDataSource.initialize()
  .then(() => {
    console.log(`Se realizó la conexión a la base de datos: ${database}`);
    
    // Iniciar el servidor HTTP
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("❌ Error al conectar la DB:", error);
  });
