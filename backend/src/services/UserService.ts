import { Repository } from 'typeorm';
import { User, Person, UserStatus } from '../entities';
import { AppDataSource } from '../config/database';
import { ERROR_MESSAGES } from '../utils';

/**
 * Servicio de Usuarios
 * 
 * Gestiona toda la lógica de negocio relacionada con usuarios:
 * - Obtener información de usuarios
 * - Buscar usuarios por diferentes criterios
 * - Actualizar información de usuarios
 * - Gestionar el estado de usuarios
 * 
 * Implementa el patrón Repository para acceso a datos
 */
export class UserService {
  private readonly userRepository: Repository<User>;
  private readonly personRepository: Repository<Person>;

  /**
   * Constructor del servicio
   * Inicializa los repositorios necesarios
   */
  constructor() {
    this.userRepository = AppDataSource.getRepository(User);
    this.personRepository = AppDataSource.getRepository(Person);
  }

  /**
   * Obtiene un usuario por su ID
   * Incluye los datos de la persona asociada
   * 
   * @param userId - ID del usuario a buscar
   * @returns Promise<User | null> - Usuario encontrado o null
   * 
   * @example
   * const user = await userService.getUserById(1);
   */
  async getUserById(userId: number): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['person'],
    });

    return user;
  }

  /**
   * Obtiene un usuario por su email
   * Incluye los datos de la persona asociada
   * 
   * @param email - Email del usuario a buscar
   * @returns Promise<User | null> - Usuario encontrado o null
   * 
   * @example
   * const user = await userService.getUserByEmail('juan@example.com');
   */
  async getUserByEmail(email: string): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
      relations: ['person'],
    });

    return user;
  }

  /**
   * Obtiene todos los usuarios activos del sistema
   * Incluye los datos de las personas asociadas
   * 
   * @returns Promise<User[]> - Lista de usuarios activos
   * 
   * @example
   * const users = await userService.getAllActiveUsers();
   */
  async getAllActiveUsers(): Promise<User[]> {
    const users = await this.userRepository.find({
      where: { status: UserStatus.ACTIVE },
      relations: ['person'],
      order: {
        created_at: 'DESC',
      },
    });

    return users;
  }

  /**
   * Obtiene todos los usuarios del sistema (todos los estados)
   * Incluye los datos de las personas asociadas
   * 
   * @returns Promise<User[]> - Lista de todos los usuarios
   * 
   * @example
   * const users = await userService.getAllUsers();
   */
  async getAllUsers(): Promise<User[]> {
    const users = await this.userRepository.find({
      relations: ['person'],
      order: {
        created_at: 'DESC',
      },
    });

    return users;
  }

  /**
   * Actualiza el estado de un usuario
   * 
   * @param userId - ID del usuario
   * @param status - Nuevo estado del usuario
   * @returns Promise<User> - Usuario actualizado
   * @throws Error si el usuario no existe
   * 
   * @example
   * const user = await userService.updateUserStatus(1, UserStatus.INACTIVE);
   */
  async updateUserStatus(userId: number, status: UserStatus): Promise<User> {
    const user = await this.getUserById(userId);

    if (!user) {
      throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    user.status = status;
    return await this.userRepository.save(user);
  }

  /**
   * Actualiza la información de la persona asociada al usuario
   * 
   * @param userId - ID del usuario
   * @param personData - Datos a actualizar
   * @returns Promise<Person> - Persona actualizada
   * @throws Error si el usuario o la persona no existe
   * 
   * @example
   * const person = await userService.updatePersonInfo(1, {
   *   names: 'Juan Carlos',
   *   surnames: 'Pérez Gómez'
   * });
   */
  async updatePersonInfo(
    userId: number,
    personData: Partial<{ names: string; surnames: string }>
  ): Promise<Person> {
    const user = await this.getUserById(userId);

    if (!user) {
      throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    if (!user.person) {
      throw new Error(ERROR_MESSAGES.PERSON_NOT_FOUND);
    }

    // Actualizar solo los campos proporcionados
    if (personData.names !== undefined) {
      user.person.names = personData.names;
    }

    if (personData.surnames !== undefined) {
      user.person.surnames = personData.surnames;
    }

    return await this.personRepository.save(user.person);
  }

  /**
   * Verifica si un email ya está registrado
   * 
   * @param email - Email a verificar
   * @returns Promise<boolean> - true si existe, false si no
   * 
   * @example
   * const exists = await userService.emailExists('juan@example.com');
   */
  async emailExists(email: string): Promise<boolean> {
    const count = await this.userRepository.count({
      where: { email: email.toLowerCase() },
    });

    return count > 0;
  }

  /**
   * Verifica si un professional_id ya está registrado
   * 
   * @param professionalId - Identificador profesional a verificar
   * @returns Promise<boolean> - true si existe, false si no
   * 
   * @example
   * const exists = await userService.professionalIdExists(123456789);
   */
  async professionalIdExists(professionalId: number): Promise<boolean> {
    const count = await this.personRepository.count({
      where: { professional_id: professionalId },
    });

    return count > 0;
  }

  /**
   * Elimina un usuario del sistema (soft delete - marca como inactivo)
   * En lugar de eliminar el registro, cambia el estado a INACTIVE
   * 
   * @param userId - ID del usuario a eliminar
   * @returns Promise<void>
   * @throws Error si el usuario no existe
   * 
   * @example
   * await userService.deleteUser(1);
   */
  async deleteUser(userId: number): Promise<void> {
    const user = await this.getUserById(userId);

    if (!user) {
      throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    // Soft delete: cambiar estado a inactivo
    user.status = UserStatus.INACTIVE;
    await this.userRepository.save(user);
  }

  /**
   * Elimina permanentemente un usuario del sistema (hard delete)
   * ⚠️ PRECAUCIÓN: Esta acción es irreversible
   * 
   * @param userId - ID del usuario a eliminar permanentemente
   * @returns Promise<void>
   * @throws Error si el usuario no existe
   * 
   * @example
   * await userService.hardDeleteUser(1);
   */
  async hardDeleteUser(userId: number): Promise<void> {
    const user = await this.getUserById(userId);

    if (!user) {
      throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    // Eliminar usuario (person se eliminará por CASCADE)
    await this.userRepository.remove(user);
  }
}

/**
 * Instancia singleton del servicio de usuarios
 * Se exporta una única instancia para usar en toda la aplicación
 */
export const userService = new UserService();
