import { Request } from 'express';
import { User } from '../entities';

/**
 * Extensión de la interfaz Request de Express
 * Añade la propiedad 'user' que se establece después de la autenticación
 */
declare global {
  namespace Express {
    /**
     * Interfaz extendida de Request
     * Incluye el usuario autenticado después de pasar por el middleware de autenticación
     */
    interface Request {
      /**
       * Usuario autenticado actual
       * Se establece en el middleware de autenticación después de validar el JWT
       */
      user?: User;
    }
  }
}

export {};
