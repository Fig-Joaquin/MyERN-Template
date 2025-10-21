import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import personRoutes from './person.routes';
import professionalRoutes from './professional.routes';
import contactMethodRoutes from './contactMethod.routes';

/**
 * Router Principal
 * 
 * Agrupa y organiza todas las rutas de la aplicación
 * Cada módulo tiene su propio router con su base path
 * 
 * Estructura:
 * - /api/auth - Rutas de autenticación
 * - /api/users - Rutas de usuarios
 * - /api/persons - Rutas de personas
 * - /api/professionals - Rutas de profesionales
 * - /api/contact-methods - Rutas de métodos de contacto
 */
const router = Router();

/**
 * Montar rutas de autenticación en /api/auth
 * 
 * Rutas disponibles:
 * - POST /api/auth/register
 * - POST /api/auth/login
 * - GET /api/auth/me
 */
router.use('/auth', authRoutes);

/**
 * Montar rutas de usuarios en /api/users
 * 
 * Rutas disponibles:
 * - GET /api/users
 * - GET /api/users/me
 * - PATCH /api/users/me
 * - GET /api/users/:id
 */
router.use('/users', userRoutes);

/**
 * Montar rutas de personas en /api/persons
 */
router.use('/persons', personRoutes);

/**
 * Montar rutas de profesionales en /api/professionals
 */
router.use('/professionals', professionalRoutes);

/**
 * Montar rutas de métodos de contacto en /api/contact-methods
 */
router.use('/contact-methods', contactMethodRoutes);

export default router;
