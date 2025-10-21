import { Request, Response } from 'express';
import { userService } from '../services';
import {
  sendSuccess,
  sendInternalError,
  sendNotFound,
  sendUnauthorized,
  SUCCESS_MESSAGES,
} from '../utils';

/**
 * Controlador de Usuarios
 * 
 * Maneja las peticiones HTTP relacionadas con gestión de usuarios:
 * - Obtener lista de usuarios
 * - Obtener usuario por ID
 * - Actualizar información de usuario
 * - Gestionar estado de usuarios
 * 
 * Implementa manejo de errores centralizado y respuestas estandarizadas
 */
export class UserController {
  /**
   * Obtiene todos los usuarios activos del sistema
   * 
   * GET /api/users
   * 
   * Headers requeridos:
   * - Authorization: Bearer <token>
   * 
   * @param req - Request de Express
   * @param res - Response de Express
   * 
   * @returns 200 con lista de usuarios activos
   * 
   * @example
   * GET /api/users
   * Headers: { Authorization: "Bearer <token>" }
   */
  async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      // Obtener todos los usuarios activos
      const users = await userService.getAllActiveUsers();

      // Remover passwords de la respuesta
      const usersWithoutPasswords = users.map((user: any) => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });

      sendSuccess(res, 'Usuarios obtenidos exitosamente', usersWithoutPasswords);
    } catch (error) {
      if (error instanceof Error) {
        sendInternalError(res, error.message);
        return;
      }

      sendInternalError(res, 'Error al obtener usuarios');
    }
  }

  /**
   * Obtiene un usuario por su ID
   * 
   * GET /api/users/:id
   * 
   * Headers requeridos:
   * - Authorization: Bearer <token>
   * 
   * Params:
   * - id: ID del usuario
   * 
   * @param req - Request de Express
   * @param res - Response de Express
   * 
   * @returns 200 con datos del usuario, o 404 si no existe
   * 
   * @example
   * GET /api/users/1
   * Headers: { Authorization: "Bearer <token>" }
   */
  async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const idParam = req.params.id;

      if (!idParam) {
        sendNotFound(res, 'ID de usuario no proporcionado');
        return;
      }

      const userId = parseInt(idParam, 10);

      // Validar que el ID sea un número válido
      if (isNaN(userId)) {
        sendNotFound(res, 'ID de usuario inválido');
        return;
      }

      // Buscar usuario
      const user = await userService.getUserById(userId);

      if (!user) {
        sendNotFound(res, 'Usuario no encontrado');
        return;
      }

      // Remover password de la respuesta
      const { password: _, ...userWithoutPassword } = user as any;

      sendSuccess(res, SUCCESS_MESSAGES.USER_FOUND, userWithoutPassword);
    } catch (error) {
      if (error instanceof Error) {
        sendInternalError(res, error.message);
        return;
      }

      sendInternalError(res, 'Error al obtener usuario');
    }
  }

  /**
   * Actualiza la información personal del usuario autenticado
   * 
   * PATCH /api/users/me
   * 
   * Headers requeridos:
   * - Authorization: Bearer <token>
   * 
   * Body:
   * - names?: string (opcional)
   * - surnames?: string (opcional)
   * 
   * @param req - Request de Express
   * @param res - Response de Express
   * 
   * @returns 200 con datos actualizados, o 401/500 en caso de error
   * 
   * @example
   * PATCH /api/users/me
   * Headers: { Authorization: "Bearer <token>" }
   * Body: { "names": "Juan Carlos", "surnames": "Pérez Gómez" }
   */
  async updateMyProfile(req: Request, res: Response): Promise<void> {
    try {
      const user = req.user;

      if (!user) {
        sendUnauthorized(res, 'Usuario no autenticado');
        return;
      }

      const { names, surnames } = req.body;

      // Validar que al menos un campo esté presente
      if (!names && !surnames) {
        sendInternalError(res, 'Debe proporcionar al menos un campo para actualizar');
        return;
      }

      // Actualizar información
      const updatedPerson = await userService.updatePersonInfo(user.id, {
        names,
        surnames,
      });

      sendSuccess(res, SUCCESS_MESSAGES.USER_UPDATED, updatedPerson);
    } catch (error) {
      if (error instanceof Error) {
        sendInternalError(res, error.message);
        return;
      }

      sendInternalError(res, 'Error al actualizar perfil');
    }
  }

  /**
   * Obtiene el perfil completo del usuario autenticado
   * (Alternativa a auth/me, puede incluir más información en el futuro)
   * 
   * GET /api/users/me
   * 
   * Headers requeridos:
   * - Authorization: Bearer <token>
   * 
   * @param req - Request de Express
   * @param res - Response de Express
   * 
   * @returns 200 con datos del usuario
   * 
   * @example
   * GET /api/users/me
   * Headers: { Authorization: "Bearer <token>" }
   */
  async getMyProfile(req: Request, res: Response): Promise<void> {
    try {
      const user = req.user;

      if (!user) {
        sendUnauthorized(res, 'Usuario no autenticado');
        return;
      }

      // Obtener usuario actualizado con todas sus relaciones
      const fullUser = await userService.getUserById(user.id);

      if (!fullUser) {
        sendNotFound(res, 'Usuario no encontrado');
        return;
      }

      // Remover password de la respuesta
      const { password: _, ...userWithoutPassword } = fullUser as any;

      sendSuccess(res, SUCCESS_MESSAGES.USER_FOUND, userWithoutPassword);
    } catch (error) {
      if (error instanceof Error) {
        sendInternalError(res, error.message);
        return;
      }

      sendInternalError(res, 'Error al obtener perfil');
    }
  }
}

/**
 * Instancia singleton del controlador de usuarios
 * Se exporta una única instancia para usar en las rutas
 */
export const userController = new UserController();
