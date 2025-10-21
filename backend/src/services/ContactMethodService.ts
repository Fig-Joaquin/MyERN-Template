/**
 * Servicio de negocio para la gestión de métodos de contacto
 * 
 * Este servicio proporciona operaciones CRUD y lógica de negocio
 * para la entidad ContactMethod, incluyendo:
 * - Creación de métodos de contacto asociados a personas
 * - Consultas con filtros (activos, preferidos, verificados, por tipo)
 * - Actualización de métodos de contacto
 * - Eliminación lógica (soft delete) cambiando is_active
 * - Validaciones de negocio (contacto preferido único por tipo)
 */

import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { ContactMethod, ContactMethodType, Person } from '../entities';
import { CreateContactMethodDto, UpdateContactMethodDto } from '../dto';

/**
 * Clase de servicio para gestionar métodos de contacto
 * Implementa toda la lógica de negocio relacionada con contactos
 */
export class ContactMethodService {
  /**
   * Repositorios de TypeORM para operaciones de base de datos
   */
  private readonly contactMethodRepository: Repository<ContactMethod>;
  private readonly personRepository: Repository<Person>;

  /**
   * Constructor - Inicializa los repositorios
   */
  constructor() {
    this.contactMethodRepository = AppDataSource.getRepository(ContactMethod);
    this.personRepository = AppDataSource.getRepository(Person);
  }

  /**
   * Crear un nuevo método de contacto asociado a una persona
   * 
   * Validaciones:
   * - La persona debe existir
   * - Si is_preferred = true, desactivar otros contactos preferidos del mismo tipo
   * 
   * @param personId - ID de la persona
   * @param data - Datos del método de contacto desde el DTO
   * @returns ContactMethod - Método de contacto creado
   * @throws Error si la persona no existe
   */
  async create(personId: number, data: CreateContactMethodDto): Promise<ContactMethod> {
    // Verificar que la persona existe
    const person = await this.personRepository.findOne({
      where: { id: personId }
    });

    if (!person) {
      throw new Error('La persona especificada no existe');
    }

    // Si se marca como preferido, desactivar otros contactos preferidos del mismo tipo
    if (data.is_preferred) {
      await this.contactMethodRepository.update(
        {
          person: { id: personId },
          type: data.type,
          is_preferred: true
        },
        { is_preferred: false }
      );
    }

    // Crear el nuevo método de contacto
    const contactMethod = this.contactMethodRepository.create({
      ...data,
      person
    } as any);

    const saved = await this.contactMethodRepository.save(contactMethod);
    return (Array.isArray(saved) ? saved[0] : saved) as ContactMethod;
  }

  /**
   * Obtener todos los métodos de contacto con filtros opcionales
   * 
   * Filtros disponibles:
   * - personId: Filtrar por persona específica
   * - type: Filtrar por tipo de contacto (email, phone, etc.)
   * - isActive: Filtrar solo activos o inactivos
   * - isPreferred: Filtrar solo contactos preferidos
   * - isVerified: Filtrar solo contactos verificados
   * 
   * @param filters - Objeto con filtros opcionales
   * @returns ContactMethod[] - Array de métodos de contacto
   */
  async findAll(filters?: {
    personId?: number;
    type?: ContactMethodType;
    isActive?: boolean;
    isPreferred?: boolean;
    isVerified?: boolean;
  }): Promise<ContactMethod[]> {
    const queryBuilder = this.contactMethodRepository
      .createQueryBuilder('contactMethod')
      .leftJoinAndSelect('contactMethod.person', 'person');

    // Aplicar filtros si existen
    if (filters?.personId !== undefined) {
      queryBuilder.andWhere('contactMethod.person_id = :personId', {
        personId: filters.personId
      });
    }

    if (filters?.type !== undefined) {
      queryBuilder.andWhere('contactMethod.type = :type', {
        type: filters.type
      });
    }

    if (filters?.isActive !== undefined) {
      queryBuilder.andWhere('contactMethod.is_active = :isActive', {
        isActive: filters.isActive
      });
    }

    if (filters?.isPreferred !== undefined) {
      queryBuilder.andWhere('contactMethod.is_preferred = :isPreferred', {
        isPreferred: filters.isPreferred
      });
    }

    if (filters?.isVerified !== undefined) {
      queryBuilder.andWhere('contactMethod.is_verified = :isVerified', {
        isVerified: filters.isVerified
      });
    }

    // Ordenar por preferido primero, luego por verificado, luego por fecha de creación
    queryBuilder.orderBy('contactMethod.is_preferred', 'DESC');
    queryBuilder.addOrderBy('contactMethod.is_verified', 'DESC');
    queryBuilder.addOrderBy('contactMethod.created_at', 'DESC');

    return await queryBuilder.getMany();
  }

  /**
   * Obtener un método de contacto por su ID
   * 
   * @param id - ID del método de contacto
   * @returns ContactMethod | null - Método de contacto encontrado o null
   */
  async findById(id: number): Promise<ContactMethod | null> {
    return await this.contactMethodRepository.findOne({
      where: { id },
      relations: ['person']
    });
  }

  /**
   * Obtener todos los métodos de contacto de una persona específica
   * 
   * @param personId - ID de la persona
   * @returns ContactMethod[] - Array de métodos de contacto de la persona
   */
  async findByPersonId(personId: number): Promise<ContactMethod[]> {
    return await this.contactMethodRepository.find({
      where: { person: { id: personId } },
      relations: ['person'],
      order: {
        is_preferred: 'DESC',
        is_verified: 'DESC',
        created_at: 'DESC'
      }
    });
  }

  /**
   * Obtener métodos de contacto por tipo para una persona
   * 
   * @param personId - ID de la persona
   * @param type - Tipo de contacto (email, phone, etc.)
   * @returns ContactMethod[] - Array de métodos de contacto del tipo especificado
   */
  async findByPersonIdAndType(
    personId: number,
    type: ContactMethodType
  ): Promise<ContactMethod[]> {
    return await this.contactMethodRepository.find({
      where: {
        person: { id: personId },
        type,
        is_active: true
      },
      relations: ['person'],
      order: {
        is_preferred: 'DESC',
        is_verified: 'DESC',
        created_at: 'DESC'
      }
    });
  }

  /**
   * Actualizar un método de contacto existente
   * 
   * Validaciones:
   * - El método de contacto debe existir
   * - Si is_preferred = true, desactivar otros contactos preferidos del mismo tipo
   * 
   * @param id - ID del método de contacto a actualizar
   * @param data - Datos a actualizar desde el DTO
   * @returns ContactMethod | null - Método de contacto actualizado o null si no existe
   */
  async update(id: number, data: UpdateContactMethodDto): Promise<ContactMethod | null> {
    const contactMethod = await this.findById(id);

    if (!contactMethod) {
      return null;
    }

    // Si se marca como preferido, desactivar otros contactos preferidos del mismo tipo
    if (data.is_preferred && !contactMethod.is_preferred) {
      await this.contactMethodRepository.update(
        {
          person: { id: contactMethod.person.id },
          type: contactMethod.type,
          is_preferred: true,
          id: contactMethod.id // Excluir el actual
        },
        { is_preferred: false }
      );
    }

    // Actualizar el método de contacto
    await this.contactMethodRepository.update(id, data as any);

    // Retornar el método de contacto actualizado
    return await this.findById(id);
  }

  /**
   * Eliminar un método de contacto (soft delete - solo marca como inactivo)
   * 
   * @param id - ID del método de contacto a eliminar
   * @returns boolean - true si se eliminó correctamente
   */
  async delete(id: number): Promise<boolean> {
    const contactMethod = await this.findById(id);

    if (!contactMethod) {
      return false;
    }

    // Soft delete - marcar como inactivo
    await this.contactMethodRepository.update(id, { is_active: false });

    return true;
  }

  /**
   * Eliminar permanentemente un método de contacto (hard delete)
   * ⚠️ Usar con precaución - esta operación es irreversible
   * 
   * @param id - ID del método de contacto a eliminar permanentemente
   * @returns boolean - true si se eliminó correctamente
   */
  async hardDelete(id: number): Promise<boolean> {
    const result = await this.contactMethodRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  /**
   * Marcar un método de contacto como preferido
   * Desactiva automáticamente otros contactos preferidos del mismo tipo
   * 
   * @param id - ID del método de contacto a marcar como preferido
   * @returns ContactMethod | null - Método de contacto actualizado o null si no existe
   */
  async setPreferred(id: number): Promise<ContactMethod | null> {
    const contactMethod = await this.findById(id);

    if (!contactMethod) {
      return null;
    }

    // Desactivar otros contactos preferidos del mismo tipo
    await this.contactMethodRepository.update(
      {
        person: { id: contactMethod.person.id },
        type: contactMethod.type,
        is_preferred: true
      },
      { is_preferred: false }
    );

    // Marcar como preferido
    await this.contactMethodRepository.update(id, { is_preferred: true });

    return await this.findById(id);
  }

  /**
   * Marcar un método de contacto como verificado
   * 
   * @param id - ID del método de contacto a marcar como verificado
   * @returns ContactMethod | null - Método de contacto actualizado o null si no existe
   */
  async setVerified(id: number): Promise<ContactMethod | null> {
    const contactMethod = await this.findById(id);

    if (!contactMethod) {
      return null;
    }

    // Marcar como verificado
    await this.contactMethodRepository.update(id, { is_verified: true });

    return await this.findById(id);
  }
}
