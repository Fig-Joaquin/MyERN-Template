import { User } from '../entities';

/**
 * Tipos relacionados con autenticación y autorización
 */

/**
 * Payload del JWT (JSON Web Token)
 * Contiene la información que se codifica en el token
 */
export interface JwtPayload {
  /**
   * ID del usuario
   */
  userId: number;

  /**
   * Email del usuario
   */
  email: string;

  /**
   * Fecha de emisión del token (timestamp)
   */
  iat?: number;

  /**
   * Fecha de expiración del token (timestamp)
   */
  exp?: number;
}

/**
 * Respuesta de autenticación exitosa
 * Se devuelve al hacer login o registro
 */
export interface AuthResponse {
  /**
   * Token JWT para autenticación
   */
  token: string;

  /**
   * Datos del usuario autenticado (sin password)
   */
  user: Omit<User, 'password'>;

  /**
   * Tipo de token (siempre 'Bearer')
   */
  tokenType: string;

  /**
   * Tiempo de expiración del token en segundos
   */
  expiresIn: number;
}

/**
 * Datos para el registro de un nuevo usuario
 */
export interface RegisterData {
  /**
   * Nombres de la persona
   */
  names: string;

  /**
   * Apellidos de la persona
   */
  surnames: string;

  /**
   * Identificador profesional (cédula, DNI, pasaporte)
   * Campo opcional - puede ser null o undefined
   */
  professionalId?: number | null;

  /**
   * Email único para el usuario
   */
  email: string;

  /**
   * Contraseña en texto plano (se hasheará antes de guardar)
   */
  password: string;
}

/**
 * Datos para el login
 */
export interface LoginData {
  /**
   * Email del usuario
   */
  email: string;

  /**
   * Contraseña en texto plano
   */
  password: string;
}
