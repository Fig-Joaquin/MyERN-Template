/**
 * Servicio de negocio para la gestión de profesionales
 * 
 * Este servicio proporciona operaciones CRUD y lógica de negocio
 * para la entidad Professional, incluyendo:
 * - Creación de profesionales asociados a personas
 * - Consultas con filtros (activos, principales, por persona)
 * - Actualización de profesionales
 * - Eliminación lógica (soft delete) cambiando is_active
 * - Validaciones de negocio (profesión principal única por persona)
 */

import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Professional, Person } from '../entities';
import { CreateProfessionalDto, UpdateProfessionalDto } from '../dto';

/**
 * Clase de servicio para gestionar profesionales
 * Implementa toda la lógica de negocio relacionada con profesionales
 */
export class ProfessionalService {
  /**
   * Repositorio de TypeORM para operaciones de base de datos
   */
  private readonly professionalRepository: Repository<Professional>;
  private readonly personRepository: Repository<Person>;

  /**
   * Constructor - Inicializa los repositorios
   */
  constructor() {
    this.professionalRepository = AppDataSource.getRepository(Professional);
    this.personRepository = AppDataSource.getRepository(Person);
  }

  /**
   * Crear un nuevo profesional asociado a una persona
   * 
   * Validaciones:
   * - La persona debe existir
   * - Si is_primary = true, desactivar otras profesiones principales
   * 
   * @param personId - ID de la persona
   * @param data - Datos del profesional desde el DTO
   * @returns Professional - Profesional creado
   * @throws Error si la persona no existe
   */
  async create(personId: number, data: CreateProfessionalDto): Promise<Professional> {
    // Verificar que la persona existe
    const person = await this.personRepository.findOne({
      where: { id: personId }
    });

    if (!person) {
      throw new Error('La persona especificada no existe');
    }

    // Si se marca como profesión principal, desactivar las demás
    if (data.is_primary) {
      await this.professionalRepository.update(
        { person: { id: personId }, is_primary: true },
        { is_primary: false }
      );
    }

    // Crear el nuevo profesional
    const professional = this.professionalRepository.create({
      ...data,
      person
    } as any);

    const saved = await this.professionalRepository.save(professional);
    return (Array.isArray(saved) ? saved[0] : saved) as Professional;
  }

  /**
   * Obtener todos los profesionales con filtros opcionales
   * 
   * Filtros disponibles:
   * - personId: Filtrar por persona específica
   * - isActive: Filtrar solo activos o inactivos
   * - isPrimary: Filtrar solo profesiones principales
   * 
   * @param filters - Objeto con filtros opcionales
   * @returns Professional[] - Array de profesionales
   */
  async findAll(filters?: {
    personId?: number;
    isActive?: boolean;
    isPrimary?: boolean;
  }): Promise<Professional[]> {
    const queryBuilder = this.professionalRepository
      .createQueryBuilder('professional')
      .leftJoinAndSelect('professional.person', 'person');

    // Aplicar filtros si existen
    if (filters?.personId !== undefined) {
      queryBuilder.andWhere('professional.person_id = :personId', {
        personId: filters.personId
      });
    }

    if (filters?.isActive !== undefined) {
      queryBuilder.andWhere('professional.is_active = :isActive', {
        isActive: filters.isActive
      });
    }

    if (filters?.isPrimary !== undefined) {
      queryBuilder.andWhere('professional.is_primary = :isPrimary', {
        isPrimary: filters.isPrimary
      });
    }

    // Ordenar por profesión principal primero, luego por fecha de creación
    queryBuilder.orderBy('professional.is_primary', 'DESC');
    queryBuilder.addOrderBy('professional.created_at', 'DESC');

    return await queryBuilder.getMany();
  }

  /**
   * Obtener un profesional por su ID
   * 
   * @param id - ID del profesional
   * @returns Professional | null - Profesional encontrado o null
   */
  async findById(id: number): Promise<Professional | null> {
    return await this.professionalRepository.findOne({
      where: { id },
      relations: ['person']
    });
  }

  /**
   * Obtener todas las profesiones de una persona específica
   * 
   * @param personId - ID de la persona
   * @returns Professional[] - Array de profesionales de la persona
   */
  async findByPersonId(personId: number): Promise<Professional[]> {
    return await this.professionalRepository.find({
      where: { person: { id: personId } },
      relations: ['person'],
      order: {
        is_primary: 'DESC',
        created_at: 'DESC'
      }
    });
  }

  /**
   * Actualizar un profesional existente
   * 
   * Validaciones:
   * - El profesional debe existir
   * - Si is_primary = true, desactivar otras profesiones principales
   * 
   * @param id - ID del profesional a actualizar
   * @param data - Datos a actualizar desde el DTO
   * @returns Professional | null - Profesional actualizado o null si no existe
   */
  async update(id: number, data: UpdateProfessionalDto): Promise<Professional | null> {
    const professional = await this.findById(id);

    if (!professional) {
      return null;
    }

    // Si se marca como profesión principal, desactivar las demás
    if (data.is_primary && !professional.is_primary) {
      await this.professionalRepository.update(
        {
          person: { id: professional.person.id },
          is_primary: true,
          id: professional.id // Excluir el actual
        },
        { is_primary: false }
      );
    }

    // Actualizar el profesional
    await this.professionalRepository.update(id, data as any);

    // Retornar el profesional actualizado
    return await this.findById(id);
  }

  /**
   * Eliminar un profesional (soft delete - solo marca como inactivo)
   * 
   * @param id - ID del profesional a eliminar
   * @returns boolean - true si se eliminó correctamente
   */
  async delete(id: number): Promise<boolean> {
    const professional = await this.findById(id);

    if (!professional) {
      return false;
    }

    // Soft delete - marcar como inactivo
    await this.professionalRepository.update(id, { is_active: false });

    return true;
  }

  /**
   * Eliminar permanentemente un profesional (hard delete)
   * ⚠️ Usar con precaución - esta operación es irreversible
   * 
   * @param id - ID del profesional a eliminar permanentemente
   * @returns boolean - true si se eliminó correctamente
   */
  async hardDelete(id: number): Promise<boolean> {
    const result = await this.professionalRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  /**
   * Marcar una profesión como principal
   * Desactiva automáticamente otras profesiones principales de la misma persona
   * 
   * @param id - ID del profesional a marcar como principal
   * @returns Professional | null - Profesional actualizado o null si no existe
   */
  async setPrimary(id: number): Promise<Professional | null> {
    const professional = await this.findById(id);

    if (!professional) {
      return null;
    }

    // Desactivar otras profesiones principales
    await this.professionalRepository.update(
      { person: { id: professional.person.id }, is_primary: true },
      { is_primary: false }
    );

    // Marcar como principal
    await this.professionalRepository.update(id, { is_primary: true });

    return await this.findById(id);
  }
}
