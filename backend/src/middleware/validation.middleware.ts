import { Request, Response, NextFunction } from 'express';
import { ZodError, z } from 'zod';
import { sendValidationError } from '../utils';

/**
 * Middleware de Validación con Zod
 * 
 * Valida el body, query o params de una petición contra un esquema Zod.
 * Si la validación falla, retorna 400 Bad Request con los errores detallados.
 * Si es exitosa, reemplaza los datos con los datos validados y transformados.
 * 
 * @param schema - Esquema de Zod para validar
 * @param target - Parte del request a validar ('body', 'query', 'params')
 * @returns Middleware de Express
 * 
 * @example
 * // Validar el body con un esquema
 * router.post('/register', validate(registerSchema, 'body'), authController.register);
 * 
 * @example
 * // Validar query params
 * router.get('/users', validate(querySchema, 'query'), userController.list);
 */
export const validate = (
  schema: z.ZodType<any>,
  target: 'body' | 'query' | 'params' = 'body'
) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // Validar y transformar los datos
      const validated = await schema.parseAsync(req[target]);

      // Reemplazar los datos originales con los validados
      req[target] = validated;

      // Continuar con el siguiente middleware
      next();
    } catch (error) {
      // Si es un error de Zod, formatear los errores
      if (error instanceof ZodError) {
        const formattedErrors = error.issues.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
        }));

        sendValidationError(
          res,
          'Error de validación en los datos enviados',
          formattedErrors
        );
        return;
      }

      // Si es otro tipo de error, retornar error genérico
      sendValidationError(res, 'Error al validar los datos');
    }
  };
};
