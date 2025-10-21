import jwt from 'jsonwebtoken';
import { Repository } from 'typeorm';
import { User, Person, UserStatus } from '../entities';
import { AppDataSource } from '../config/database';
import { env } from '../config/env';
import {
  JwtPayload,
  AuthResponse,
  RegisterData,
  LoginData,
} from '../types/auth.types';
import { JWT_CONSTANTS, ERROR_MESSAGES } from '../utils';

/**
 * Servicio de Autenticación
 * 
 * Gestiona toda la lógica de negocio relacionada con autenticación:
 * - Registro de nuevos usuarios
 * - Login y generación de tokens JWT
 * - Validación de credenciales
 * 
 * Implementa el patrón Repository para acceso a datos
 */
export class AuthService {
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
   * Registra un nuevo usuario en el sistema
   * 
   * Proceso:
   * 1. Valida que el email no esté registrado
   * 2. Valida que el professional_id no exista
   * 3. Crea la persona asociada
   * 4. Crea el usuario con la contraseña hasheada automáticamente
   * 5. Genera el token JWT
   * 
   * @param data - Datos del usuario a registrar
   * @returns Promise<AuthResponse> - Token y datos del usuario
   * @throws Error si el email o professional_id ya existen
   * 
   * @example
   * const result = await authService.register({
   *   names: 'Juan',
   *   surnames: 'Pérez',
   *   professionalId: 123456789,
   *   email: 'juan@example.com',
   *   password: 'Password123'
   * });
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    // Verificar si el email ya está registrado
    const existingUser = await this.userRepository.findOne({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error(ERROR_MESSAGES.USER_ALREADY_EXISTS);
    }

    // Verificar si el professional_id ya existe (solo si se proporciona)
    if (data.professionalId) {
      const existingPerson = await this.personRepository.findOne({
        where: { professional_id: data.professionalId },
      });

      if (existingPerson) {
        throw new Error(ERROR_MESSAGES.PROFESSIONAL_ID_EXISTS);
      }
    }

    // Crear la persona
    const person = this.personRepository.create({
      names: data.names,
      surnames: data.surnames,
      professional_id: data.professionalId ?? null,
    });

    const savedPerson = await this.personRepository.save(person);

    // Crear el usuario
    // La contraseña se hasheará automáticamente en el hook @BeforeInsert
    const user = this.userRepository.create({
      person_id: savedPerson.id,
      email: data.email,
      password: data.password,
      status: Number(UserStatus.ACTIVE), // Forzar conversión a número
    });

    const savedUser = await this.userRepository.save(user);

    // Cargar la persona asociada para la respuesta
    const userWithPerson = await this.userRepository.findOne({
      where: { id: savedUser.id },
      relations: ['person'],
    });

    if (!userWithPerson) {
      throw new Error(ERROR_MESSAGES.INTERNAL_ERROR);
    }

    // Generar token JWT
    const token = this.generateToken(userWithPerson);

    // Preparar respuesta sin el password
    const { password: _, ...userWithoutPassword } = userWithPerson as any;

    return {
      token,
      user: userWithoutPassword,
      tokenType: JWT_CONSTANTS.TOKEN_TYPE,
      expiresIn: JWT_CONSTANTS.EXPIRES_IN,
    };
  }

  /**
   * Autentica un usuario en el sistema
   * 
   * Proceso:
   * 1. Busca el usuario por email (incluyendo password)
   * 2. Valida que el usuario exista
   * 3. Valida que el usuario esté activo
   * 4. Compara la contraseña con bcrypt
   * 5. Genera el token JWT
   * 
   * @param data - Credenciales de login
   * @returns Promise<AuthResponse> - Token y datos del usuario
   * @throws Error si las credenciales son inválidas o el usuario está inactivo
   * 
   * @example
   * const result = await authService.login({
   *   email: 'juan@example.com',
   *   password: 'Password123'
   * });
   */
  async login(data: LoginData): Promise<AuthResponse> {
    // Buscar usuario por email, incluyendo el campo password
    const user = await this.userRepository.findOne({
      where: { email: data.email },
      select: ['id', 'email', 'password', 'status', 'person_id', 'created_at', 'updated_at'],
      relations: ['person'],
    });

    // Validar que el usuario existe
    if (!user) {
      throw new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    // Validar que el usuario esté activo
    // Convertir a número para asegurar comparación correcta
    const userStatus = Number(user.status);
    if (userStatus !== UserStatus.ACTIVE) {
      throw new Error(ERROR_MESSAGES.USER_INACTIVE);
    }

    // Comparar la contraseña
    const isPasswordValid = await user.comparePassword(data.password);

    if (!isPasswordValid) {
      throw new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    // Generar token JWT
    const token = this.generateToken(user);

    // Preparar respuesta sin el password
    const { password: _, ...userWithoutPassword } = user as any;

    return {
      token,
      user: userWithoutPassword,
      tokenType: JWT_CONSTANTS.TOKEN_TYPE,
      expiresIn: JWT_CONSTANTS.EXPIRES_IN,
    };
  }

  /**
   * Genera un token JWT para un usuario
   * 
   * El token incluye:
   * - userId: ID del usuario
   * - email: Email del usuario
   * - iat: Fecha de emisión (timestamp)
   * - exp: Fecha de expiración (timestamp)
   * 
   * @param user - Usuario para el cual generar el token
   * @returns string - Token JWT firmado
   * @private
   * 
   * @example
   * const token = this.generateToken(user);
   */
  private generateToken(user: User): string {
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
    };

    return jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: JWT_CONSTANTS.EXPIRES_IN,
    });
  }

  /**
   * Verifica y decodifica un token JWT
   * 
   * @param token - Token JWT a verificar
   * @returns JwtPayload - Payload decodificado del token
   * @throws Error si el token es inválido o ha expirado
   * 
   * @example
   * const payload = authService.verifyToken(token);
   */
  verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch (error) {
      // Re-lanzar el error con un mensaje más descriptivo
      const errorMessage = error instanceof Error ? error.message : ERROR_MESSAGES.TOKEN_INVALID;
      throw new Error(errorMessage === 'jwt expired' ? 'Token expirado' : ERROR_MESSAGES.TOKEN_INVALID);
    }
  }
}

/**
 * Instancia singleton del servicio de autenticación
 * Se exporta una única instancia para usar en toda la aplicación
 */
export const authService = new AuthService();
