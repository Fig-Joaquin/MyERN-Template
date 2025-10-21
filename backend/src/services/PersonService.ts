/**
 * Servicio de negocio para la gestión de personas
 * 
 * Este servicio proporciona operaciones CRUD y lógica de negocio
 * para la entidad Person, incluyendo:
 * - Creación de personas
 * - Consultas con filtros (búsqueda, professional_id)
 * - Actualización de personas
 * - Eliminación (soft delete o hard delete)
 * - Validaciones de negocio (professional_id único)
 */

import { Repository, Like } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Person } from '../entities';
import { CreatePersonDto, UpdatePersonDto } from '../dto';

/**
 * Clase de servicio para gestionar personas
 * Implementa toda la lógica de negocio relacionada con personas
 */
export class PersonService {
  /**
   * Repositorio de TypeORM para operaciones de base de datos
   */
  private readonly personRepository: Repository<Person>;

  /**
   * Constructor - Inicializa el repositorio
   */
  constructor() {
    this.personRepository = AppDataSource.getRepository(Person);
  }

  /**
   * Crear una nueva persona
   * 
   * Validaciones:
   * - Si se proporciona professional_id, debe ser único
   * 
   * @param data - Datos de la persona desde el DTO
   * @returns Person - Persona creada
   * @throws Error si el professional_id ya existe
   */
  async create(data: CreatePersonDto): Promise<Person> {
    // Verificar que el professional_id sea único (si se proporciona)
    if (data.professional_id) {
      const existingPerson = await this.personRepository.findOne({
        where: { professional_id: data.professional_id }
      });

      if (existingPerson) {
        throw new Error('El professional_id ya está registrado');
      }
    }

    // Crear la persona
    const person = this.personRepository.create({
      names: data.names,
      surnames: data.surnames,
      professional_id: data.professional_id ?? null,
    });

    return await this.personRepository.save(person);
  }

  /**
   * Obtener todas las personas con filtros opcionales
   * 
   * Filtros disponibles:
   * - professionalId: Filtrar por professional_id específico
   * - search: Buscar en nombres y apellidos (parcial, case-insensitive)
   * 
   * @param filters - Objeto con filtros opcionales
   * @returns Person[] - Array de personas
   */
  async findAll(filters?: {
    professionalId?: number;
    search?: string;
  }): Promise<Person[]> {
    const queryBuilder = this.personRepository.createQueryBuilder('person');

    // Aplicar filtros si existen
    if (filters?.professionalId !== undefined) {
      queryBuilder.andWhere('person.professional_id = :professionalId', {
        professionalId: filters.professionalId
      });
    }

    if (filters?.search) {
      queryBuilder.andWhere(
        '(person.names LIKE :search OR person.surnames LIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    // Ordenar por fecha de creación descendente
    queryBuilder.orderBy('person.created_at', 'DESC');

    return await queryBuilder.getMany();
  }

  /**
   * Obtener una persona por su ID
   * 
   * @param id - ID de la persona
   * @returns Person | null - Persona encontrada o null
   */
  async findById(id: number): Promise<Person | null> {
    return await this.personRepository.findOne({
      where: { id },
      relations: ['user', 'professionals', 'contactMethods']
    });
  }

  /**
   * Obtener una persona por su professional_id
   * 
   * @param professionalId - ID profesional
   * @returns Person | null - Persona encontrada o null
   */
  async findByProfessionalId(professionalId: number): Promise<Person | null> {
    return await this.personRepository.findOne({
      where: { professional_id: professionalId },
      relations: ['user', 'professionals', 'contactMethods']
    });
  }

  /**
   * Actualizar una persona existente
   * 
   * Validaciones:
   * - La persona debe existir
   * - Si se actualiza professional_id, debe ser único
   * 
   * @param id - ID de la persona a actualizar
   * @param data - Datos a actualizar desde el DTO
   * @returns Person | null - Persona actualizada o null si no existe
   * @throws Error si el professional_id ya existe
   */
  async update(id: number, data: UpdatePersonDto): Promise<Person | null> {
    const person = await this.findById(id);

    if (!person) {
      return null;
    }

    // Verificar que el professional_id sea único (si se actualiza)
    if (data.professional_id && data.professional_id !== person.professional_id) {
      const existingPerson = await this.personRepository.findOne({
        where: { professional_id: data.professional_id }
      });

      if (existingPerson && existingPerson.id !== id) {
        throw new Error('El professional_id ya está registrado');
      }
    }

    // Actualizar solo los campos proporcionados
    if (data.names !== undefined) person.names = data.names;
    if (data.surnames !== undefined) person.surnames = data.surnames;
    if (data.professional_id !== undefined) {
      person.professional_id = data.professional_id ?? null;
    }

    return await this.personRepository.save(person);
  }

  /**
   * Eliminar una persona permanentemente (hard delete)
   * ⚠️ Usar con precaución - esta operación es irreversible
   * 
   * Nota: Solo se puede eliminar si no tiene un usuario asociado
   * 
   * @param id - ID de la persona a eliminar
   * @returns boolean - true si se eliminó correctamente
   * @throws Error si la persona tiene un usuario asociado
   */
  async delete(id: number): Promise<boolean> {
    const person = await this.findById(id);

    if (!person) {
      return false;
    }

    // Verificar que no tenga usuario asociado
    if (person.user) {
      throw new Error('No se puede eliminar una persona con usuario asociado');
    }

    const result = await this.personRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  /**
   * Buscar personas por nombre completo (parcial)
   * 
   * @param searchTerm - Término de búsqueda
   * @returns Person[] - Personas que coinciden con la búsqueda
   */
  async searchByName(searchTerm: string): Promise<Person[]> {
    return await this.personRepository.find({
      where: [
        { names: Like(`%${searchTerm}%`) },
        { surnames: Like(`%${searchTerm}%`) }
      ],
      order: {
        created_at: 'DESC'
      }
    });
  }

  /**
   * Contar total de personas
   * 
   * @returns number - Total de personas registradas
   */
  async count(): Promise<number> {
    return await this.personRepository.count();
  }
}
