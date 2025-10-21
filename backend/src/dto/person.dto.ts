/**
 * DTOs (Data Transfer Objects) para la entidad Person
 * 
 * Contiene:
 * - Esquemas de validación Zod para crear y actualizar personas
 * - Tipos TypeScript inferidos desde los esquemas
 * - Validaciones de negocio y restricciones de datos
 */

import { z } from 'zod';

/**
 * Schema Zod para crear una nueva persona
 * 
 * Validaciones:
 * - names: Obligatorio, mínimo 2 caracteres, máximo 100
 * - surnames: Obligatorio, mínimo 2 caracteres, máximo 100
 * - professional_id: Opcional, número positivo único
 * 
 * Ejemplo: { names: "Juan Carlos", surnames: "Pérez García", professional_id: 12345678 }
 */
export const CreatePersonSchema = z.object({
  names: z
    .string({ message: 'Los nombres son requeridos' })
    .min(2, 'Los nombres deben tener al menos 2 caracteres')
    .max(100, 'Los nombres no pueden exceder 100 caracteres')
    .trim(),
  
  surnames: z
    .string({ message: 'Los apellidos son requeridos' })
    .min(2, 'Los apellidos deben tener al menos 2 caracteres')
    .max(100, 'Los apellidos no pueden exceder 100 caracteres')
    .trim(),
  
  professional_id: z
    .number({
      message: 'El identificador profesional debe ser un número',
    })
    .int('El identificador profesional debe ser un número entero')
    .positive('El identificador profesional debe ser un número positivo')
    .optional()
    .nullable(),
});

/**
 * Schema Zod para actualizar una persona existente
 * 
 * Todas las propiedades son opcionales (partial)
 * Permite actualizar solo los campos necesarios
 * 
 * Ejemplo: { names: "Juan Alberto" }
 */
export const UpdatePersonSchema = CreatePersonSchema.partial();

/**
 * Schema Zod para query params al listar personas
 * 
 * Validaciones:
 * - professional_id: Opcional, filtrar por ID profesional
 * - search: Opcional, buscar en nombres y apellidos
 * 
 * Ejemplo: ?professional_id=12345678&search=juan
 */
export const GetPersonsQuerySchema = z.object({
  professional_id: z
    .string()
    .regex(/^\d+$/, 'El professional_id debe ser un número')
    .transform(Number)
    .optional(),
  
  search: z
    .string()
    .min(2, 'La búsqueda debe tener al menos 2 caracteres')
    .optional(),
});

/**
 * Tipos TypeScript inferidos desde los schemas Zod
 * Garantizan consistencia entre validación y tipos
 */
export type CreatePersonDto = z.infer<typeof CreatePersonSchema>;
export type UpdatePersonDto = z.infer<typeof UpdatePersonSchema>;
export type GetPersonsQueryDto = z.infer<typeof GetPersonsQuerySchema>;
