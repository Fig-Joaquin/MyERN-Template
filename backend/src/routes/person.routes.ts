/**
 * Rutas para la gestión de personas
 * 
 * Define todos los endpoints HTTP relacionados con personas:
 * - GET /persons - Listar personas con filtros
 * - GET /persons/count - Obtener total de personas
 * - GET /persons/search/:term - Buscar por nombre
 * - GET /persons/:id - Obtener persona por ID
 * - GET /persons/professional/:professionalId - Obtener por professional_id
 * - POST /persons - Crear persona
 * - PUT /persons/:id - Actualizar persona
 * - DELETE /persons/:id - Eliminar persona
 * 
 * Incluye validación con Zod y autenticación con JWT
 */

import { Router } from 'express';
import { PersonController } from '../controllers';
import { authMiddleware } from '../middleware';
import { validate } from '../middleware/validation.middleware';
import {
  CreatePersonSchema,
  UpdatePersonSchema,
  GetPersonsQuerySchema,
} from '../dto';

const router = Router();
const personController = new PersonController();

/**
 * Rutas públicas - No requieren autenticación
 */

/**
 * GET /persons
 * Obtener lista de personas con filtros opcionales
 * Query params: professional_id?, search?
 */
router.get(
  '/',
  validate(GetPersonsQuerySchema, 'query'),
  personController.getAll
);

/**
 * GET /persons/count
 * Obtener total de personas registradas
 */
router.get('/count', personController.getCount);

/**
 * GET /persons/search/:term
 * Buscar personas por nombre o apellido
 */
router.get('/search/:term', personController.search);

/**
 * GET /persons/professional/:professionalId
 * Obtener una persona por su professional_id
 */
router.get('/professional/:professionalId', personController.getByProfessionalId);

/**
 * GET /persons/:id
 * Obtener una persona por su ID
 */
router.get('/:id', personController.getById);

/**
 * Rutas protegidas - Requieren autenticación
 * Todas las operaciones de escritura requieren estar autenticado
 */

/**
 * POST /persons
 * Crear una nueva persona
 * Body: CreatePersonDto
 */
router.post(
  '/',
  authMiddleware,
  validate(CreatePersonSchema, 'body'),
  personController.create
);

/**
 * PUT /persons/:id
 * Actualizar una persona existente
 * Body: UpdatePersonDto
 */
router.put(
  '/:id',
  authMiddleware,
  validate(UpdatePersonSchema, 'body'),
  personController.update
);

/**
 * DELETE /persons/:id
 * Eliminar una persona
 */
router.delete('/:id', authMiddleware, personController.delete);

export default router;
