/**
 * Controlador para gestionar personas
 * 
 * Maneja las peticiones HTTP relacionadas con personas:
 * - GET /persons - Obtener lista de personas con filtros
 * - GET /persons/:id - Obtener una persona por ID
 * - GET /persons/professional/:professionalId - Obtener por professional_id
 * - POST /persons - Crear una nueva persona
 * - PUT /persons/:id - Actualizar una persona
 * - DELETE /persons/:id - Eliminar una persona
 * - GET /persons/search/:term - Buscar personas por nombre
 * 
 * Todas las respuestas siguen el formato estándar de la API
 */

import { Request, Response } from 'express';
import { PersonService } from '../services';
import {
  CreatePersonDto,
  UpdatePersonDto,
  GetPersonsQueryDto,
} from '../dto';
import { sendSuccess, sendError } from '../utils';

/**
 * Clase controlador para endpoints de personas
 * Implementa validación y manejo de errores para todas las operaciones
 */
export class PersonController {
  /**
   * Instancia del servicio de personas
   */
  private readonly personService: PersonService;

  /**
   * Constructor - Inicializa el servicio
   */
  constructor() {
    this.personService = new PersonService();
  }

  /**
   * GET /persons
   * Obtener lista de personas con filtros opcionales
   * 
   * Query params:
   * - professional_id?: number - Filtrar por professional_id
   * - search?: string - Buscar en nombres y apellidos
   * 
   * @returns 200 - Lista de personas
   * @returns 500 - Error interno del servidor
   */
  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters = req.query as unknown as GetPersonsQueryDto;
      
      const queryFilters: {
        professionalId?: number;
        search?: string;
      } = {};
      
      if (filters.professional_id !== undefined) {
        queryFilters.professionalId = filters.professional_id;
      }
      if (filters.search !== undefined) {
        queryFilters.search = filters.search;
      }

      const persons = await this.personService.findAll(queryFilters);

      sendSuccess(res, 'Personas obtenidas exitosamente', persons);
    } catch (error) {
      console.error('Error en PersonController.getAll:', error);
      sendError(res, 'Error al obtener personas', 500);
    }
  };

  /**
   * GET /persons/:id
   * Obtener una persona específica por su ID
   * 
   * Params:
   * - id: number - ID de la persona
   * 
   * @returns 200 - Persona encontrada
   * @returns 404 - Persona no encontrada
   * @returns 500 - Error interno del servidor
   */
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const personId = parseInt(id!, 10);

      if (isNaN(personId)) {
        sendError(res, 'ID de persona inválido', 400);
        return;
      }

      const person = await this.personService.findById(personId);

      if (!person) {
        sendError(res, 'Persona no encontrada', 404);
        return;
      }

      sendSuccess(res, 'Persona obtenida exitosamente', person);
    } catch (error) {
      console.error('Error en PersonController.getById:', error);
      sendError(res, 'Error al obtener persona', 500);
    }
  };

  /**
   * GET /persons/professional/:professionalId
   * Obtener una persona por su professional_id
   * 
   * Params:
   * - professionalId: number - ID profesional
   * 
   * @returns 200 - Persona encontrada
   * @returns 404 - Persona no encontrada
   * @returns 500 - Error interno del servidor
   */
  getByProfessionalId = async (req: Request, res: Response): Promise<void> => {
    try {
      const { professionalId } = req.params;
      const profId = parseInt(professionalId!, 10);

      if (isNaN(profId)) {
        sendError(res, 'Professional ID inválido', 400);
        return;
      }

      const person = await this.personService.findByProfessionalId(profId);

      if (!person) {
        sendError(res, 'Persona no encontrada', 404);
        return;
      }

      sendSuccess(res, 'Persona obtenida exitosamente', person);
    } catch (error) {
      console.error('Error en PersonController.getByProfessionalId:', error);
      sendError(res, 'Error al obtener persona', 500);
    }
  };

  /**
   * POST /persons
   * Crear una nueva persona
   * 
   * Body: CreatePersonDto
   * - names: string - Nombres
   * - surnames: string - Apellidos
   * - professional_id?: number - ID profesional (opcional)
   * 
   * @returns 201 - Persona creada exitosamente
   * @returns 400 - Datos inválidos
   * @returns 409 - Professional ID ya existe
   * @returns 500 - Error interno del servidor
   */
  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const data: CreatePersonDto = req.body;

      const person = await this.personService.create(data);

      sendSuccess(res, 'Persona creada exitosamente', person, 201);
    } catch (error) {
      console.error('Error en PersonController.create:', error);
      
      if (error instanceof Error && error.message.includes('ya está registrado')) {
        sendError(res, error.message, 409);
        return;
      }

      sendError(res, 'Error al crear persona', 500);
    }
  };

  /**
   * PUT /persons/:id
   * Actualizar una persona existente
   * 
   * Params:
   * - id: number - ID de la persona
   * 
   * Body: UpdatePersonDto (todos los campos opcionales)
   * 
   * @returns 200 - Persona actualizada exitosamente
   * @returns 404 - Persona no encontrada
   * @returns 409 - Professional ID ya existe
   * @returns 500 - Error interno del servidor
   */
  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const personId = parseInt(id!, 10);

      if (isNaN(personId)) {
        sendError(res, 'ID de persona inválido', 400);
        return;
      }

      const data: UpdatePersonDto = req.body;

      const person = await this.personService.update(personId, data);

      if (!person) {
        sendError(res, 'Persona no encontrada', 404);
        return;
      }

      sendSuccess(res, 'Persona actualizada exitosamente', person);
    } catch (error) {
      console.error('Error en PersonController.update:', error);
      
      if (error instanceof Error && error.message.includes('ya está registrado')) {
        sendError(res, error.message, 409);
        return;
      }

      sendError(res, 'Error al actualizar persona', 500);
    }
  };

  /**
   * DELETE /persons/:id
   * Eliminar una persona permanentemente
   * 
   * Params:
   * - id: number - ID de la persona
   * 
   * @returns 200 - Persona eliminada exitosamente
   * @returns 404 - Persona no encontrada
   * @returns 409 - Persona tiene usuario asociado
   * @returns 500 - Error interno del servidor
   */
  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const personId = parseInt(id!, 10);

      if (isNaN(personId)) {
        sendError(res, 'ID de persona inválido', 400);
        return;
      }

      const success = await this.personService.delete(personId);

      if (!success) {
        sendError(res, 'Persona no encontrada', 404);
        return;
      }

      sendSuccess(res, 'Persona eliminada exitosamente', null);
    } catch (error) {
      console.error('Error en PersonController.delete:', error);
      
      if (error instanceof Error && error.message.includes('usuario asociado')) {
        sendError(res, error.message, 409);
        return;
      }

      sendError(res, 'Error al eliminar persona', 500);
    }
  };

  /**
   * GET /persons/search/:term
   * Buscar personas por nombre o apellido
   * 
   * Params:
   * - term: string - Término de búsqueda
   * 
   * @returns 200 - Personas encontradas
   * @returns 500 - Error interno del servidor
   */
  search = async (req: Request, res: Response): Promise<void> => {
    try {
      const { term } = req.params;

      if (!term || term.length < 2) {
        sendError(res, 'El término de búsqueda debe tener al menos 2 caracteres', 400);
        return;
      }

      const persons = await this.personService.searchByName(term);

      sendSuccess(res, 'Búsqueda completada exitosamente', persons);
    } catch (error) {
      console.error('Error en PersonController.search:', error);
      sendError(res, 'Error al buscar personas', 500);
    }
  };

  /**
   * GET /persons/count
   * Obtener el total de personas registradas
   * 
   * @returns 200 - Total de personas
   * @returns 500 - Error interno del servidor
   */
  getCount = async (_req: Request, res: Response): Promise<void> => {
    try {
      const count = await this.personService.count();

      sendSuccess(res, 'Total de personas obtenido', { count });
    } catch (error) {
      console.error('Error en PersonController.getCount:', error);
      sendError(res, 'Error al obtener total de personas', 500);
    }
  };
}
