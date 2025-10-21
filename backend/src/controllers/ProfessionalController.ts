/**
 * Controlador para gestionar profesionales
 * Maneja las peticiones HTTP relacionadas con profesionales
 */

import { Request, Response } from 'express';
import { ProfessionalService } from '../services';
import {
  CreateProfessionalDto,
  UpdateProfessionalDto,
  GetProfessionalsQueryDto,
} from '../dto';
import { sendSuccess, sendError } from '../utils';

export class ProfessionalController {
  private readonly professionalService: ProfessionalService;

  constructor() {
    this.professionalService = new ProfessionalService();
  }

  /**
   * GET /professionals - Obtener lista con filtros opcionales
   */
  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters = req.query as unknown as GetProfessionalsQueryDto;
      
      const queryFilters: {
        personId?: number;
        isActive?: boolean;
        isPrimary?: boolean;
      } = {};
      
      if (filters.person_id !== undefined) queryFilters.personId = filters.person_id;
      if (filters.is_active !== undefined) queryFilters.isActive = filters.is_active;
      if (filters.is_primary !== undefined) queryFilters.isPrimary = filters.is_primary;

      const professionals = await this.professionalService.findAll(queryFilters);

      sendSuccess(res, 'Profesionales obtenidos exitosamente', professionals);
    } catch (error) {
      console.error('Error en ProfessionalController.getAll:', error);
      sendError(res, 'Error al obtener profesionales', 500);
    }
  };

  /**
   * GET /professionals/:id - Obtener un profesional por ID
   */
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const professionalId = parseInt(id!, 10);

      if (isNaN(professionalId)) {
        sendError(res, 'ID de profesional inválido', 400);
        return;
      }

      const professional = await this.professionalService.findById(professionalId);

      if (!professional) {
        sendError(res, 'Profesional no encontrado', 404);
        return;
      }

      sendSuccess(res, 'Profesional obtenido exitosamente', professional);
    } catch (error) {
      console.error('Error en ProfessionalController.getById:', error);
      sendError(res, 'Error al obtener profesional', 500);
    }
  };

  /**
   * GET /persons/:personId/professionals - Obtener profesionales de una persona
   */
  getByPersonId = async (req: Request, res: Response): Promise<void> => {
    try {
      const { personId } = req.params;
      const id = parseInt(personId!, 10);

      if (isNaN(id)) {
        sendError(res, 'ID de persona inválido', 400);
        return;
      }

      const professionals = await this.professionalService.findByPersonId(id);
      sendSuccess(res, 'Profesionales obtenidos exitosamente', professionals);
    } catch (error) {
      console.error('Error en ProfessionalController.getByPersonId:', error);
      sendError(res, 'Error al obtener profesionales', 500);
    }
  };

  /**
   * POST /persons/:personId/professionals - Crear profesional
   */
  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const { personId } = req.params;
      const id = parseInt(personId!, 10);

      if (isNaN(id)) {
        sendError(res, 'ID de persona inválido', 400);
        return;
      }

      const data: CreateProfessionalDto = req.body;
      const professional = await this.professionalService.create(id, data);

      sendSuccess(res, 'Profesional creado exitosamente', professional, 201);
    } catch (error) {
      console.error('Error en ProfessionalController.create:', error);
      sendError(res, 'Error al crear profesional', 500);
    }
  };

  /**
   * PUT /professionals/:id - Actualizar profesional
   */
  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const professionalId = parseInt(id!, 10);

      if (isNaN(professionalId)) {
        sendError(res, 'ID de profesional inválido', 400);
        return;
      }

      const data: UpdateProfessionalDto = req.body;
      const professional = await this.professionalService.update(professionalId, data);

      if (!professional) {
        sendError(res, 'Profesional no encontrado', 404);
        return;
      }

      sendSuccess(res, 'Profesional actualizado exitosamente', professional);
    } catch (error) {
      console.error('Error en ProfessionalController.update:', error);
      sendError(res, 'Error al actualizar profesional', 500);
    }
  };

  /**
   * DELETE /professionals/:id - Eliminar profesional (soft delete)
   */
  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const professionalId = parseInt(id!, 10);

      if (isNaN(professionalId)) {
        sendError(res, 'ID de profesional inválido', 400);
        return;
      }

      const success = await this.professionalService.delete(professionalId);

      if (!success) {
        sendError(res, 'Profesional no encontrado', 404);
        return;
      }

      sendSuccess(res, 'Profesional eliminado exitosamente', null);
    } catch (error) {
      console.error('Error en ProfessionalController.delete:', error);
      sendError(res, 'Error al eliminar profesional', 500);
    }
  };

  /**
   * PATCH /professionals/:id/set-primary - Marcar como principal
   */
  setPrimary = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const professionalId = parseInt(id!, 10);

      if (isNaN(professionalId)) {
        sendError(res, 'ID de profesional inválido', 400);
        return;
      }

      const professional = await this.professionalService.setPrimary(professionalId);

      if (!professional) {
        sendError(res, 'Profesional no encontrado', 404);
        return;
      }

      sendSuccess(res, 'Profesional marcado como principal', professional);
    } catch (error) {
      console.error('Error en ProfessionalController.setPrimary:', error);
      sendError(res, 'Error al marcar como principal', 500);
    }
  };
}
