import { Router } from 'express';
import { userController } from '../controllers';
import { authMiddleware } from '../middleware';

/**
 * Router de Usuarios
 * 
 * Define todas las rutas relacionadas con gestión de usuarios:
 * - GET / - Obtener todos los usuarios
 * - GET /me - Obtener perfil propio
 * - PATCH /me - Actualizar perfil propio
 * - GET /:id - Obtener usuario por ID
 * 
 * Base path: /api/users
 * 
 * ⚠️ Todas las rutas requieren autenticación (authMiddleware)
 */
const router = Router();

/**
 * Aplicar middleware de autenticación a todas las rutas
 * Todas las rutas de usuarios requieren un token JWT válido
 */

router.use(authMiddleware);

/**
 * GET /api/users
 */

router.get(
  '/',
  userController.getAllUsers.bind(userController)
);

/**
 * GET /api/users/me
 * Obtiene el perfil completo del usuario autenticado
 */
router.get(
  '/me',
  userController.getMyProfile.bind(userController)
);

/**
 * PATCH /api/users/me
 * Actualiza la información personal del usuario autenticado
 */
router.patch(
  '/me',
  userController.updateMyProfile.bind(userController)
);

/**
 * GET /api/users/:id

 * Obtiene un usuario específico por su ID
 */
router.get(
  '/:id',
  userController.getUserById.bind(userController)
);

export default router;
