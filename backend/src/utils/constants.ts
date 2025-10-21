/**
 * Constantes de la aplicación
 * Centraliza valores constantes usados en el proyecto
 */

/**
 * Constantes de JWT
 */
export const JWT_CONSTANTS = {
  /**
   * Tiempo de expiración del token en segundos (24 horas)
   */
  EXPIRES_IN: 86400,

  /**
   * Tipo de token
   */
  TOKEN_TYPE: 'Bearer',
} as const;

/**
 * Constantes de estado HTTP
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

/**
 * Mensajes de error comunes
 */
export const ERROR_MESSAGES = {
  // Autenticación
  INVALID_CREDENTIALS: 'Credenciales inválidas',
  TOKEN_NOT_PROVIDED: 'Token no proporcionado',
  TOKEN_INVALID: 'Token inválido o expirado',
  UNAUTHORIZED: 'No autorizado para realizar esta acción',

  // Usuario
  USER_NOT_FOUND: 'Usuario no encontrado',
  USER_ALREADY_EXISTS: 'El email ya está registrado',
  USER_INACTIVE: 'Usuario inactivo',

  // Person
  PERSON_NOT_FOUND: 'Persona no encontrada',
  PROFESSIONAL_ID_EXISTS: 'El identificador profesional ya está registrado',

  // Validación
  VALIDATION_ERROR: 'Error de validación',
  INVALID_DATA: 'Datos inválidos',

  // Servidor
  INTERNAL_ERROR: 'Error interno del servidor',
} as const;

/**
 * Mensajes de éxito comunes
 */
export const SUCCESS_MESSAGES = {
  // Autenticación
  LOGIN_SUCCESS: 'Inicio de sesión exitoso',
  REGISTER_SUCCESS: 'Registro exitoso',
  LOGOUT_SUCCESS: 'Cierre de sesión exitoso',

  // Usuario
  USER_CREATED: 'Usuario creado exitosamente',
  USER_UPDATED: 'Usuario actualizado exitosamente',
  USER_DELETED: 'Usuario eliminado exitosamente',
  USER_FOUND: 'Usuario encontrado',

  // General
  OPERATION_SUCCESS: 'Operación exitosa',
} as const;

/**
 * Expresiones regulares comunes
 */
export const REGEX = {
  /**
   * Email válido
   */
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

  /**
   * Contraseña fuerte (mínimo 8 caracteres, 1 mayúscula, 1 minúscula, 1 número)
   */
  STRONG_PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
} as const;
