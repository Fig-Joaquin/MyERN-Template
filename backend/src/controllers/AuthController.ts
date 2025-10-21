import { Request, Response } from 'express';
import { authService } from '../services';
import { LoginDto, RegisterDto } from '../dto';
import {
  sendSuccess,
  sendInternalError,
  sendConflict,
  sendUnauthorized,
  SUCCESS_MESSAGES,
} from '../utils';

/**
 * Controlador de Autenticación
 * 
 * Maneja las peticiones HTTP relacionadas con autenticación:
 * - Registro de nuevos usuarios
 * - Login de usuarios existentes
 * - Obtención del perfil del usuario autenticado
 * 
 * Implementa manejo de errores centralizado y respuestas estandarizadas
 */
export class AuthController {
  /**
   * Registra un nuevo usuario en el sistema
   * 
   * POST /api/auth/register
   * 
   * Body (validado por middleware):
   * - names: string
   * - surnames: string
   * - professionalId: number
   * - email: string
   * - password: string
   * - confirmPassword: string
   * 
   * @param req - Request de Express (con body validado)
   * @param res - Response de Express
   * 
   * @returns 201 con token y datos del usuario, o 409/500 en caso de error
   * 
   * @example
   * POST /api/auth/register
   * {
   *   "names": "Juan",
   *   "surnames": "Pérez",
   *   "professionalId": 123456789,
   *   "email": "juan@example.com",
   *   "password": "Password123",
   *   "confirmPassword": "Password123"
   * }
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      // Los datos ya vienen validados por el middleware
      const data: RegisterDto = req.body;

      // Llamar al servicio de autenticación
      const result = await authService.register({
        names: data.names,
        surnames: data.surnames,
        professionalId: data.professionalId ?? null,
        email: data.email,
        password: data.password,
      });

      // Retornar respuesta exitosa con código 201 (Created)
      sendSuccess(res, SUCCESS_MESSAGES.REGISTER_SUCCESS, result, 201);
    } catch (error) {
      // Manejo de errores específicos
      if (error instanceof Error) {
        // Email o professional_id duplicado
        if (
          error.message.includes('ya está registrado') ||
          error.message.includes('ya existe')
        ) {
          sendConflict(res, error.message);
          return;
        }

        // Otros errores del servicio
        sendInternalError(res, error.message);
        return;
      }

      // Error desconocido
      sendInternalError(res, 'Error al registrar usuario');
    }
  }

  /**
   * Autentica un usuario en el sistema
   * 
   * POST /api/auth/login
   * 
   * Body (validado por middleware):
   * - email: string
   * - password: string
   * 
   * @param req - Request de Express (con body validado)
   * @param res - Response de Express
   * 
   * @returns 200 con token y datos del usuario, o 401/500 en caso de error
   * 
   * @example
   * POST /api/auth/login
   * {
   *   "email": "juan@example.com",
   *   "password": "Password123"
   * }
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      // Los datos ya vienen validados por el middleware
      const data: LoginDto = req.body;

      // Llamar al servicio de autenticación
      const result = await authService.login(data);

      // Retornar respuesta exitosa
      sendSuccess(res, SUCCESS_MESSAGES.LOGIN_SUCCESS, result);
    } catch (error) {
      // Manejo de errores específicos
      if (error instanceof Error) {
        // Credenciales inválidas o usuario inactivo
        if (
          error.message.includes('Credenciales') ||
          error.message.includes('inactivo')
        ) {
          sendUnauthorized(res, error.message);
          return;
        }

        // Otros errores del servicio
        sendInternalError(res, error.message);
        return;
      }

      // Error desconocido
      sendInternalError(res, 'Error al iniciar sesión');
    }
  }

  /**
   * Obtiene el perfil del usuario autenticado
   * 
   * GET /api/auth/me
   * 
   * Headers requeridos:
   * - Authorization: Bearer <token>
   * 
   * @param req - Request de Express (con usuario en req.user)
   * @param res - Response de Express
   * 
   * @returns 200 con datos del usuario, o 401 si no está autenticado
   * 
   * @example
   * GET /api/auth/me
   * Headers: { Authorization: "Bearer <token>" }
   */
  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      // El usuario ya viene en req.user gracias al middleware de autenticación
      const user = req.user;

      if (!user) {
        sendUnauthorized(res, 'Usuario no autenticado');
        return;
      }

      // Retornar datos del usuario (sin password)
      const { password: _, ...userWithoutPassword } = user as any;

      sendSuccess(res, SUCCESS_MESSAGES.USER_FOUND, userWithoutPassword);
    } catch (error) {
      // Manejo de errores
      if (error instanceof Error) {
        sendInternalError(res, error.message);
        return;
      }

      sendInternalError(res, 'Error al obtener perfil');
    }
  }
}

/**
 * Instancia singleton del controlador de autenticación
 * Se exporta una única instancia para usar en las rutas
 */
export const authController = new AuthController();
