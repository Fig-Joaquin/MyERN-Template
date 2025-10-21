/**
 * DTOs (Data Transfer Objects) para la entidad Professional
 * 
 * Contiene:
 * - Esquemas de validación Zod para crear y actualizar profesionales
 * - Tipos TypeScript inferidos desde los esquemas
 * - Validaciones de negocio y restricciones de datos
 */

import { z } from 'zod';

/**
 * Schema Zod para crear un nuevo profesional
 * 
 * Validaciones:
 * - name: Obligatorio, mínimo 2 caracteres, máximo 100
 * - description: Opcional, máximo 500 caracteres
 * - years_of_experience: Opcional, número positivo entre 0 y 100
 * - is_primary: Opcional, booleano (indica si es la profesión principal)
 * - is_active: Opcional, booleano (por defecto true)
 * 
 * Ejemplo: { name: "Barbero", description: "Especialista en cortes clásicos", years_of_experience: 5, is_primary: true }
 */
export const CreateProfessionalSchema = z.object({
  name: z.string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede exceder 100 caracteres')
    .trim(),
  
  description: z.string()
    .max(500, 'La descripción no puede exceder 500 caracteres')
    .trim()
    .optional(),
  
  years_of_experience: z.number()
    .int('Los años de experiencia deben ser un número entero')
    .min(0, 'Los años de experiencia no pueden ser negativos')
    .max(100, 'Los años de experiencia no pueden exceder 100')
    .optional(),
  
  is_primary: z.boolean()
    .optional(),
  
  is_active: z.boolean()
    .optional()
    .default(true),
});

/**
 * Schema Zod para actualizar un profesional existente
 * 
 * Todas las propiedades son opcionales (partial)
 * Permite actualizar solo los campos necesarios
 * 
 * Ejemplo: { description: "Actualización de descripción", years_of_experience: 6 }
 */
export const UpdateProfessionalSchema = CreateProfessionalSchema.partial();

/**
 * Schema Zod para query params al listar profesionales
 * 
 * Validaciones:
 * - person_id: Opcional, filtrar por ID de persona
 * - is_active: Opcional, filtrar por estado activo/inactivo
 * - is_primary: Opcional, filtrar solo profesiones principales
 * 
 * Ejemplo: ?person_id=1&is_active=true&is_primary=true
 */
export const GetProfessionalsQuerySchema = z.object({
  person_id: z.string()
    .regex(/^\d+$/, 'El person_id debe ser un número')
    .transform(Number)
    .optional(),
  
  is_active: z.enum(['true', 'false'])
    .transform(val => val === 'true')
    .optional(),
  
  is_primary: z.enum(['true', 'false'])
    .transform(val => val === 'true')
    .optional(),
});

/**
 * Tipos TypeScript inferidos desde los schemas Zod
 * Garantizan consistencia entre validación y tipos
 */
export type CreateProfessionalDto = z.infer<typeof CreateProfessionalSchema>;
export type UpdateProfessionalDto = z.infer<typeof UpdateProfessionalSchema>;
export type GetProfessionalsQueryDto = z.infer<typeof GetProfessionalsQuerySchema>;
