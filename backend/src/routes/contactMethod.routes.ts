/**
 * Rutas para la gestión de métodos de contacto
 * Define todos los endpoints HTTP relacionados con métodos de contacto
 */

import { Router } from 'express';
import { ContactMethodController } from '../controllers';
import { authMiddleware } from '../middleware';
import { validate } from '../middleware/validation.middleware';
import {
  CreateContactMethodSchema,
  UpdateContactMethodSchema,
  GetContactMethodsQuerySchema,
} from '../dto';

const router = Router();
const contactMethodController = new ContactMethodController();

/**
 * GET /contact-methods - Obtener lista con filtros
 */
router.get(
  '/',
  validate(GetContactMethodsQuerySchema, 'query'),
  contactMethodController.getAll
);

/**
 * GET /contact-methods/:id - Obtener por ID
 */
router.get('/:id', contactMethodController.getById);

/**
 * POST /persons/:personId/contact-methods - Crear método de contacto
 */
router.post(
  '/persons/:personId/contact-methods',
  authMiddleware,
  validate(CreateContactMethodSchema, 'body'),
  contactMethodController.create
);

/**
 * GET /persons/:personId/contact-methods - Obtener contactos de una persona
 */
router.get(
  '/persons/:personId/contact-methods',
  contactMethodController.getByPersonId
);

/**
 * PUT /contact-methods/:id - Actualizar método de contacto
 */
router.put(
  '/:id',
  authMiddleware,
  validate(UpdateContactMethodSchema, 'body'),
  contactMethodController.update
);

/**
 * DELETE /contact-methods/:id - Eliminar (soft delete)
 */
router.delete('/:id', authMiddleware, contactMethodController.delete);

/**
 * PATCH /contact-methods/:id/set-preferred - Marcar como preferido
 */
router.patch('/:id/set-preferred', authMiddleware, contactMethodController.setPreferred);

/**
 * PATCH /contact-methods/:id/set-verified - Marcar como verificado
 */
router.patch('/:id/set-verified', authMiddleware, contactMethodController.setVerified);

export default router;
