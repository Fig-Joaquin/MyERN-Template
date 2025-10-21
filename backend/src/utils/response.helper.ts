import { Response } from 'express';
import { ApiSuccessResponse, ApiErrorResponse } from '../types';

/**
 * Utilidades para estandarizar las respuestas de la API
 */

/**
 * Envía una respuesta exitosa estandarizada
 * 
 * @param res - Objeto Response de Express
 * @param message - Mensaje descriptivo de la operación
 * @param data - Datos a enviar en la respuesta
 * @param statusCode - Código de estado HTTP (default: 200)
 * 
 * @example
 * sendSuccess(res, 'Usuario encontrado', user, 200);
 */
export const sendSuccess = <T>(
  res: Response,
  message: string,
  data: T,
  statusCode: number = 200
): Response => {
  const response: ApiSuccessResponse<T> = {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  };

  return res.status(statusCode).json(response);
};

/**
 * Envía una respuesta de error estandarizada
 * 
 * @param res - Objeto Response de Express
 * @param message - Mensaje del error
 * @param statusCode - Código de estado HTTP (default: 500)
 * @param errorCode - Código de error personalizado (opcional)
 * @param details - Detalles adicionales del error (opcional)
 * @param path - Path de la petición (opcional)
 * 
 * @example
 * sendError(res, 'Usuario no encontrado', 404, 'USER_NOT_FOUND');
 */
export const sendError = (
  res: Response,
  message: string,
  statusCode: number = 500,
  errorCode?: string,
  details?: any,
  path?: string
): Response => {
  const response: ApiErrorResponse = {
    success: false,
    message,
    timestamp: new Date().toISOString(),
    ...(errorCode && { errorCode }),
    ...(details && { details }),
    ...(path && { path }),
  };

  return res.status(statusCode).json(response);
};

/**
 * Envía una respuesta de error de validación (400)
 * 
 * @param res - Objeto Response de Express
 * @param message - Mensaje del error
 * @param details - Detalles de los errores de validación
 * 
 * @example
 * sendValidationError(res, 'Datos inválidos', validationErrors);
 */
export const sendValidationError = (
  res: Response,
  message: string = 'Error de validación',
  details?: any
): Response => {
  return sendError(res, message, 400, 'VALIDATION_ERROR', details);
};

/**
 * Envía una respuesta de no autorizado (401)
 * 
 * @param res - Objeto Response de Express
 * @param message - Mensaje del error
 * 
 * @example
 * sendUnauthorized(res, 'Token inválido');
 */
export const sendUnauthorized = (
  res: Response,
  message: string = 'No autorizado'
): Response => {
  return sendError(res, message, 401, 'UNAUTHORIZED');
};

/**
 * Envía una respuesta de prohibido (403)
 * 
 * @param res - Objeto Response de Express
 * @param message - Mensaje del error
 * 
 * @example
 * sendForbidden(res, 'No tienes permisos para esta acción');
 */
export const sendForbidden = (
  res: Response,
  message: string = 'Prohibido'
): Response => {
  return sendError(res, message, 403, 'FORBIDDEN');
};

/**
 * Envía una respuesta de no encontrado (404)
 * 
 * @param res - Objeto Response de Express
 * @param message - Mensaje del error
 * 
 * @example
 * sendNotFound(res, 'Usuario no encontrado');
 */
export const sendNotFound = (
  res: Response,
  message: string = 'Recurso no encontrado'
): Response => {
  return sendError(res, message, 404, 'NOT_FOUND');
};

/**
 * Envía una respuesta de conflicto (409)
 * 
 * @param res - Objeto Response de Express
 * @param message - Mensaje del error
 * @param details - Detalles del conflicto
 * 
 * @example
 * sendConflict(res, 'El email ya está registrado');
 */
export const sendConflict = (
  res: Response,
  message: string,
  details?: any
): Response => {
  return sendError(res, message, 409, 'CONFLICT', details);
};

/**
 * Envía una respuesta de error interno del servidor (500)
 * 
 * @param res - Objeto Response de Express
 * @param message - Mensaje del error
 * @param details - Detalles del error (no exponer en producción)
 * 
 * @example
 * sendInternalError(res, 'Error al procesar la solicitud');
 */
export const sendInternalError = (
  res: Response,
  message: string = 'Error interno del servidor',
  details?: any
): Response => {
  return sendError(res, message, 500, 'INTERNAL_ERROR', details);
};
