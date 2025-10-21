import { Router } from 'express';
import { authController } from '../controllers';
import { validate, authMiddleware } from '../middleware';
import { loginSchema, registerSchema } from '../dto';

/**
 * Router de Autenticación
 * 
 * Define todas las rutas relacionadas con autenticación:
 * - POST /register - Registro de nuevos usuarios
 * - POST /login - Login de usuarios
 * - GET /me - Obtener perfil del usuario autenticado
 * 
 * Base path: /api/auth
 */
const router = Router();

/**
 * POST /api/auth/register
 * 
 * Registra un nuevo usuario en el sistema
 * 
 * Middleware:
 * - validate(registerSchema) - Valida el body con Zod
 */
router.post(
  '/register',
  validate(registerSchema, 'body'),
  authController.register.bind(authController)
);

/**
 * POST /api/auth/login
 * 
 * Autentica un usuario en el sistema
 */
router.post(
  '/login',
  validate(loginSchema, 'body'),
  authController.login.bind(authController)
);

/**
 * GET /api/auth/me
 * 
 * Obtiene el perfil del usuario autenticado

 */
router.get(
  '/me',
  authMiddleware,
  authController.getProfile.bind(authController)
);

export default router;
