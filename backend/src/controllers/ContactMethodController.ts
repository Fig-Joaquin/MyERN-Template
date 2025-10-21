/**
 * Controlador para gestionar métodos de contacto
 * Maneja las peticiones HTTP relacionadas con contactos
 */

import { Request, Response } from 'express';
import { ContactMethodService } from '../services';
import {
  CreateContactMethodDto,
  UpdateContactMethodDto,
  GetContactMethodsQueryDto,
} from '../dto';
import { ContactMethodType } from '../entities';
import { sendSuccess, sendError } from '../utils';

export class ContactMethodController {
  private readonly contactMethodService: ContactMethodService;

  constructor() {
    this.contactMethodService = new ContactMethodService();
  }

  /**
   * GET /contact-methods - Obtener lista con filtros opcionales
   */
  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters = req.query as unknown as GetContactMethodsQueryDto;
      
      const queryFilters: {
        personId?: number;
        type?: ContactMethodType;
        isActive?: boolean;
        isPreferred?: boolean;
        isVerified?: boolean;
      } = {};
      
      if (filters.person_id !== undefined) queryFilters.personId = filters.person_id;
      if (filters.type !== undefined) queryFilters.type = filters.type;
      if (filters.is_active !== undefined) queryFilters.isActive = filters.is_active;
      if (filters.is_preferred !== undefined) queryFilters.isPreferred = filters.is_preferred;
      if (filters.is_verified !== undefined) queryFilters.isVerified = filters.is_verified;

      const contactMethods = await this.contactMethodService.findAll(queryFilters);

      sendSuccess(res, 'Métodos de contacto obtenidos exitosamente', contactMethods);
    } catch (error) {
      console.error('Error en ContactMethodController.getAll:', error);
      sendError(res, 'Error al obtener métodos de contacto', 500);
    }
  };

  /**
   * GET /contact-methods/:id - Obtener un método de contacto por ID
   */
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const contactMethodId = parseInt(id!, 10);

      if (isNaN(contactMethodId)) {
        sendError(res, 'ID de método de contacto inválido', 400);
        return;
      }

      const contactMethod = await this.contactMethodService.findById(contactMethodId);

      if (!contactMethod) {
        sendError(res, 'Método de contacto no encontrado', 404);
        return;
      }

      sendSuccess(res, 'Método de contacto obtenido exitosamente', contactMethod);
    } catch (error) {
      console.error('Error en ContactMethodController.getById:', error);
      sendError(res, 'Error al obtener método de contacto', 500);
    }
  };

  /**
   * GET /persons/:personId/contact-methods - Obtener contactos de una persona
   */
  getByPersonId = async (req: Request, res: Response): Promise<void> => {
    try {
      const { personId } = req.params;
      const id = parseInt(personId!, 10);

      if (isNaN(id)) {
        sendError(res, 'ID de persona inválido', 400);
        return;
      }

      const contactMethods = await this.contactMethodService.findByPersonId(id);
      sendSuccess(res, 'Métodos de contacto obtenidos exitosamente', contactMethods);
    } catch (error) {
      console.error('Error en ContactMethodController.getByPersonId:', error);
      sendError(res, 'Error al obtener métodos de contacto', 500);
    }
  };

  /**
   * POST /persons/:personId/contact-methods - Crear método de contacto
   */
  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const { personId } = req.params;
      const id = parseInt(personId!, 10);

      if (isNaN(id)) {
        sendError(res, 'ID de persona inválido', 400);
        return;
      }

      const data: CreateContactMethodDto = req.body;
      const contactMethod = await this.contactMethodService.create(id, data);

      sendSuccess(res, 'Método de contacto creado exitosamente', contactMethod, 201);
    } catch (error) {
      console.error('Error en ContactMethodController.create:', error);
      sendError(res, 'Error al crear método de contacto', 500);
    }
  };

  /**
   * PUT /contact-methods/:id - Actualizar método de contacto
   */
  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const contactMethodId = parseInt(id!, 10);

      if (isNaN(contactMethodId)) {
        sendError(res, 'ID de método de contacto inválido', 400);
        return;
      }

      const data: UpdateContactMethodDto = req.body;
      const contactMethod = await this.contactMethodService.update(contactMethodId, data);

      if (!contactMethod) {
        sendError(res, 'Método de contacto no encontrado', 404);
        return;
      }

      sendSuccess(res, 'Método de contacto actualizado exitosamente', contactMethod);
    } catch (error) {
      console.error('Error en ContactMethodController.update:', error);
      sendError(res, 'Error al actualizar método de contacto', 500);
    }
  };

  /**
   * DELETE /contact-methods/:id - Eliminar método de contacto (soft delete)
   */
  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const contactMethodId = parseInt(id!, 10);

      if (isNaN(contactMethodId)) {
        sendError(res, 'ID de método de contacto inválido', 400);
        return;
      }

      const success = await this.contactMethodService.delete(contactMethodId);

      if (!success) {
        sendError(res, 'Método de contacto no encontrado', 404);
        return;
      }

      sendSuccess(res, 'Método de contacto eliminado exitosamente', null);
    } catch (error) {
      console.error('Error en ContactMethodController.delete:', error);
      sendError(res, 'Error al eliminar método de contacto', 500);
    }
  };

  /**
   * PATCH /contact-methods/:id/set-preferred - Marcar como preferido
   */
  setPreferred = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const contactMethodId = parseInt(id!, 10);

      if (isNaN(contactMethodId)) {
        sendError(res, 'ID de método de contacto inválido', 400);
        return;
      }

      const contactMethod = await this.contactMethodService.setPreferred(contactMethodId);

      if (!contactMethod) {
        sendError(res, 'Método de contacto no encontrado', 404);
        return;
      }

      sendSuccess(res, 'Método de contacto marcado como preferido', contactMethod);
    } catch (error) {
      console.error('Error en ContactMethodController.setPreferred:', error);
      sendError(res, 'Error al marcar como preferido', 500);
    }
  };

  /**
   * PATCH /contact-methods/:id/set-verified - Marcar como verificado
   */
  setVerified = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const contactMethodId = parseInt(id!, 10);

      if (isNaN(contactMethodId)) {
        sendError(res, 'ID de método de contacto inválido', 400);
        return;
      }

      const contactMethod = await this.contactMethodService.setVerified(contactMethodId);

      if (!contactMethod) {
        sendError(res, 'Método de contacto no encontrado', 404);
        return;
      }

      sendSuccess(res, 'Método de contacto marcado como verificado', contactMethod);
    } catch (error) {
      console.error('Error en ContactMethodController.setVerified:', error);
      sendError(res, 'Error al marcar como verificado', 500);
    }
  };
}
