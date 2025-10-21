import { z } from 'zod';

/**
 * Esquema de validación para el login
 * Valida que el email y password sean proporcionados correctamente
 */
export const loginSchema = z.object({
  /**
   * Email del usuario
   * Debe ser un email válido
   */
  email: z
    .string({ message: 'El email es requerido' })
    .max(150, 'El email no puede exceder 150 caracteres')
    .regex(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Debe ser un email válido'
    )
    .transform((val) => val.trim().toLowerCase()),

  /**
   * Contraseña del usuario
   * Debe tener al menos 6 caracteres
   */
  password: z
    .string({ message: 'La contraseña es requerida' })
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

/**
 * Tipo inferido del esquema de login
 */
export type LoginDto = z.infer<typeof loginSchema>;

/**
 * Esquema de validación para el registro
 * Valida todos los campos necesarios para crear un usuario y su persona asociada
 */
export const registerSchema = z.object({
  /**
   * Nombres de la persona
   * Mínimo 2 caracteres, máximo 100
   */
  names: z
    .string({ message: 'Los nombres son requeridos' })
    .min(2, 'Los nombres deben tener al menos 2 caracteres')
    .max(100, 'Los nombres no pueden exceder 100 caracteres')
    .trim(),

  /**
   * Apellidos de la persona
   * Mínimo 2 caracteres, máximo 100
   */
  surnames: z
    .string({ message: 'Los apellidos son requeridos' })
    .min(2, 'Los apellidos deben tener al menos 2 caracteres')
    .max(100, 'Los apellidos no pueden exceder 100 caracteres')
    .trim(),

  /**
   * Identificador profesional (cédula, DNI, pasaporte)
   * Campo opcional - puede ser null o undefined
   */
  professionalId: z
    .number({
      message: 'El identificador profesional debe ser un número',
    })
    .positive('El identificador profesional debe ser un número positivo')
    .int('El identificador profesional debe ser un número entero')
    .optional()
    .nullable(),
    
  /**
   * Email único para el usuario
   * Debe ser un email válido
   */
  email: z
    .string({ message: 'El email es requerido' })
    .max(150, 'El email no puede exceder 150 caracteres')
    .regex(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Debe ser un email válido'
    )
    .transform((val) => val.trim().toLowerCase()),

  /**
   * Contraseña
   * Mínimo 8 caracteres, debe contener mayúscula, minúscula y número
   */
  password: z
    .string({ message: 'La contraseña es requerida' })
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'La contraseña debe contener al menos una mayúscula, una minúscula y un número'
    ),
});

/**
 * Tipo inferido del esquema de registro
 */
export type RegisterDto = z.infer<typeof registerSchema>;
