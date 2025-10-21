/**
 * Rutas para la gestión de profesionales
 * 
 * Define todos los endpoints HTTP relacionados con profesionales:
 * - GET /professionals - Listar profesionales con filtros
 * - GET /professionals/:id - Obtener profesional por ID
 * - GET /persons/:personId/professionals - Listar profesionales de una persona
 * - POST /persons/:personId/professionals - Crear profesional para una persona
 * - PUT /professionals/:id - Actualizar profesional
 * - DELETE /professionals/:id - Eliminar profesional (soft delete)
 * - PATCH /professionals/:id/set-primary - Marcar como profesión principal
 * 
 * Incluye validación con Zod y autenticación con JWT
 */

import { Router } from 'express';
import { ProfessionalController } from '../controllers';
import { authMiddleware } from '../middleware';
import { validate } from '../middleware/validation.middleware';
import {
  CreateProfessionalSchema,
  UpdateProfessionalSchema,
  GetProfessionalsQuerySchema,
} from '../dto';

// Crear instancia del router
const router = Router();

// Crear instancia del controlador
const professionalController = new ProfessionalController();

/**
 * Rutas públicas - No requieren autenticación
 */

/**
 * GET /professionals
 * Obtener lista de profesionales con filtros opcionales
 * Query params: person_id?, is_active?, is_primary?
 */
router.get(
  '/',
  validate(GetProfessionalsQuerySchema, 'query'),
  professionalController.getAll
);

/**
 * GET /professionals/:id
 * Obtener un profesional por su ID
 */
router.get('/:id', professionalController.getById);

/**
 * Rutas protegidas - Requieren autenticación
 * Todas las operaciones de escritura requieren estar autenticado
 */

/**
 * POST /persons/:personId/professionals
 * Crear un nuevo profesional para una persona
 * Body: CreateProfessionalDto
 */
router.post(
  '/persons/:personId/professionals',
  authMiddleware,
  validate(CreateProfessionalSchema, 'body'),
  professionalController.create
);

/**
 * GET /persons/:personId/professionals
 * Obtener todos los profesionales de una persona
 */
router.get(
  '/persons/:personId/professionals',
  professionalController.getByPersonId
);

/**
 * PUT /professionals/:id
 * Actualizar un profesional existente
 * Body: UpdateProfessionalDto
 */
router.put(
  '/:id',
  authMiddleware,
  validate(UpdateProfessionalSchema, 'body'),
  professionalController.update
);

/**
 * DELETE /professionals/:id
 * Eliminar un profesional (soft delete - marca como inactivo)
 */
router.delete('/:id', authMiddleware, professionalController.delete);

/**
 * PATCH /professionals/:id/set-primary
 * Marcar un profesional como profesión principal
 * Desactiva automáticamente otras profesiones principales de la misma persona
 */
router.patch('/:id/set-primary', authMiddleware, professionalController.setPrimary);

export default router;
