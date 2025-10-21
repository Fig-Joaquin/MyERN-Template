import { Request, Response, NextFunction } from 'express';
import { authService, userService } from '../services';
import { sendUnauthorized, ERROR_MESSAGES } from '../utils';

/**
 * Middleware de Autenticación JWT
 * 
 * Verifica que la petición incluya un token JWT válido en el header Authorization.
 * Si el token es válido, adjunta el usuario al objeto request.
 * Si el token es inválido o no existe, retorna 401 Unauthorized.
 * 
 * Formato esperado del header:
 * Authorization: Bearer <token>
 * 
 * @example
 * // Uso en rutas protegidas
 * router.get('/profile', authMiddleware, profileController);
 */
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Obtener el header de autorización
    const authHeader = req.headers.authorization;

    // Verificar que el header existe
    if (!authHeader) {
      sendUnauthorized(res, ERROR_MESSAGES.TOKEN_NOT_PROVIDED);
      return;
    }

    // Verificar formato: "Bearer <token>"
    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      sendUnauthorized(res, 'Formato de token inválido. Use: Bearer <token>');
      return;
    }

    const token = parts[1];

    // Validar que el token no esté vacío
    if (!token) {
      sendUnauthorized(res, ERROR_MESSAGES.TOKEN_INVALID);
      return;
    }

    // Verificar y decodificar el token
    const payload = authService.verifyToken(token);

    // Buscar el usuario en la base de datos
    const user = await userService.getUserById(payload.userId);

    // Verificar que el usuario existe
    if (!user) {
      sendUnauthorized(res, ERROR_MESSAGES.USER_NOT_FOUND);
      return;
    }

    // Verificar que el usuario está activo
    if (!user.isActive) {
      sendUnauthorized(res, ERROR_MESSAGES.USER_INACTIVE);
      return;
    }

    // Adjuntar el usuario al request para uso en controladores
    req.user = user;

    // Continuar con la siguiente función
    next();
  } catch (error) {
    // Cualquier error en la verificación resulta en 401
    const errorMessage =
      error instanceof Error ? error.message : ERROR_MESSAGES.TOKEN_INVALID;

    sendUnauthorized(res, errorMessage);
  }
};

/**
 * Middleware de Autenticación Opcional
 * 
 * Similar a authMiddleware, pero no requiere el token.
 * Si hay un token válido, adjunta el usuario al request.
 * Si no hay token o es inválido, continúa sin adjuntar usuario.
 * 
 * Útil para rutas que cambian su comportamiento según si el usuario
 * está autenticado o no, pero que también funcionan sin autenticación.
 * 
 * @example
 * // Ruta pública que puede personalizar la respuesta si hay usuario autenticado
 * router.get('/public-data', optionalAuthMiddleware, dataController);
 */
export const optionalAuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Obtener el header de autorización
    const authHeader = req.headers.authorization;

    // Si no hay header, continuar sin usuario
    if (!authHeader) {
      next();
      return;
    }

    // Verificar formato
    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      next();
      return;
    }

    const token = parts[1];

    // Validar que el token no esté vacío
    if (!token) {
      next();
      return;
    }

    // Verificar token
    const payload = authService.verifyToken(token);

    // Buscar usuario
    const user = await userService.getUserById(payload.userId);

    // Si el usuario existe y está activo, adjuntarlo al request
    if (user && user.isActive) {
      req.user = user;
    }

    next();
  } catch (error: unknown) {
    // En caso de error, simplemente continuar sin usuario
    // No propagamos el error ya que es autenticación opcional
    if (error instanceof Error) {
      console.debug('Optional auth error:', error.message);
    }
    next();
  }
};
