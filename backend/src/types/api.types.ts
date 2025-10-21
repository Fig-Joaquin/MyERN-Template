/**
 * Tipos para respuestas estandarizadas de la API
 */

/**
 * Estructura de respuesta exitosa de la API
 */
export interface ApiSuccessResponse<T = any> {
  /**
   * Indica si la operación fue exitosa
   */
  success: true;

  /**
   * Mensaje descriptivo de la operación
   */
  message: string;

  /**
   * Datos de la respuesta
   */
  data: T;

  /**
   * Timestamp de la respuesta
   */
  timestamp: string;
}

/**
 * Estructura de respuesta de error de la API
 */
export interface ApiErrorResponse {
  /**
   * Indica que la operación falló
   */
  success: false;

  /**
   * Mensaje del error
   */
  message: string;

  /**
   * Código de error personalizado (opcional)
   */
  errorCode?: string;

  /**
   * Detalles adicionales del error (opcional)
   */
  details?: any;

  /**
   * Timestamp del error
   */
  timestamp: string;

  /**
   * Path de la petición donde ocurrió el error
   */
  path?: string;
}

/**
 * Unión de tipos para cualquier respuesta de la API
 */
export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiErrorResponse;
