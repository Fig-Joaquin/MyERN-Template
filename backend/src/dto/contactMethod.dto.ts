/**
 * DTOs (Data Transfer Objects) para la entidad ContactMethod
 * 
 * Contiene:
 * - Esquemas de validación Zod para crear y actualizar métodos de contacto
 * - Tipos TypeScript inferidos desde los esquemas
 * - Validaciones específicas por tipo de contacto (email, teléfono, redes sociales)
 */

import { z } from 'zod';
import { ContactMethodType } from '../entities';

/**
 * Expresiones regulares para validaciones de formatos
 */
const PHONE_REGEX = /^[+]?[(]?\d{1,4}[)]?[-\s.]?[(]?\d{1,4}[)]?[-\s.]?\d{1,9}$/;
const INSTAGRAM_REGEX = /^@?[\w.]{1,30}$/;
const TELEGRAM_REGEX = /^@?\w{5,32}$/;
const FACEBOOK_REGEX = /^[\w.]{5,50}$/;

/**
 * Schema Zod para crear un nuevo método de contacto
 * 
 * Validaciones:
 * - type: Obligatorio, debe ser uno de los valores del enum ContactMethodType
 * - value: Obligatorio, validación específica según el tipo
 * - label: Opcional, etiqueta descriptiva (ej: "Personal", "Trabajo")
 * - is_preferred: Opcional, indica si es el método preferido de contacto
 * - is_verified: Opcional, indica si el contacto está verificado
 * - is_active: Opcional, booleano (por defecto true)
 * - notes: Opcional, notas adicionales
 * 
 * Ejemplo: { type: "phone", value: "+34612345678", label: "Personal", is_preferred: true }
 */
export const CreateContactMethodSchema = z.object({
  type: z.enum(ContactMethodType, {
    message: 'Tipo de contacto no válido'
  }),
  
  value: z.string()
    .min(1, 'El valor del contacto es obligatorio')
    .max(255, 'El valor no puede exceder 255 caracteres')
    .trim(),
  
  label: z.string()
    .max(100, 'La etiqueta no puede exceder 100 caracteres')
    .trim()
    .optional(),
  
  is_preferred: z.boolean()
    .optional(),
  
  is_verified: z.boolean()
    .optional(),
  
  is_active: z.boolean()
    .optional()
    .default(true),
  
  notes: z.string()
    .max(500, 'Las notas no pueden exceder 500 caracteres')
    .trim()
    .optional(),
}).refine((data) => {
  /**
   * Validación personalizada según el tipo de contacto
   * Cada tipo tiene sus propias reglas de formato
   */
  switch (data.type) {
    case ContactMethodType.EMAIL: {
      // Validar formato de email
      const emailSchema = z.string().email();
      return emailSchema.safeParse(data.value).success;
    }
    
    case ContactMethodType.PHONE:
    case ContactMethodType.WHATSAPP: {
      // Validar formato de teléfono (internacional)
      return PHONE_REGEX.test(data.value);
    }
    
    case ContactMethodType.INSTAGRAM: {
      // Validar formato de usuario de Instagram
      return INSTAGRAM_REGEX.test(data.value);
    }
    
    case ContactMethodType.TELEGRAM: {
      // Validar formato de usuario de Telegram
      return TELEGRAM_REGEX.test(data.value);
    }
    
    case ContactMethodType.FACEBOOK: {
      // Validar formato de usuario de Facebook
      return FACEBOOK_REGEX.test(data.value);
    }
    
    case ContactMethodType.OTHER: {
      // Sin validación específica
      return true;
    }
    
    default:
      return false;
  }
}, {
  message: 'El formato del valor no es válido para el tipo de contacto especificado',
  path: ['value']
});

/**
 * Schema Zod para actualizar un método de contacto existente
 * 
 * Todas las propiedades son opcionales (partial)
 * No permite cambiar el tipo después de crear
 * 
 * Ejemplo: { value: "+34699887766", is_verified: true }
 */
export const UpdateContactMethodSchema = CreateContactMethodSchema
  .omit({ type: true }) // No permitir cambiar el tipo
  .partial();

/**
 * Schema Zod para query params al listar métodos de contacto
 * 
 * Validaciones:
 * - person_id: Opcional, filtrar por ID de persona
 * - type: Opcional, filtrar por tipo de contacto
 * - is_active: Opcional, filtrar por estado activo/inactivo
 * - is_preferred: Opcional, filtrar solo contactos preferidos
 * - is_verified: Opcional, filtrar solo contactos verificados
 * 
 * Ejemplo: ?person_id=1&type=phone&is_active=true&is_preferred=true
 */
export const GetContactMethodsQuerySchema = z.object({
  person_id: z.string()
    .regex(/^\d+$/, 'El person_id debe ser un número')
    .transform(Number)
    .optional(),
  
  type: z.nativeEnum(ContactMethodType)
    .optional(),
  
  is_active: z.enum(['true', 'false'])
    .transform(val => val === 'true')
    .optional(),
  
  is_preferred: z.enum(['true', 'false'])
    .transform(val => val === 'true')
    .optional(),
  
  is_verified: z.enum(['true', 'false'])
    .transform(val => val === 'true')
    .optional(),
});

/**
 * Tipos TypeScript inferidos desde los schemas Zod
 * Garantizan consistencia entre validación y tipos
 */
export type CreateContactMethodDto = z.infer<typeof CreateContactMethodSchema>;
export type UpdateContactMethodDto = z.infer<typeof UpdateContactMethodSchema>;
export type GetContactMethodsQueryDto = z.infer<typeof GetContactMethodsQuerySchema>;
