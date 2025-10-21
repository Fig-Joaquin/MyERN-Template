import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Person } from './Person';

/**
 * Tipos de métodos de contacto disponibles
 */
export enum ContactMethodType {
  PHONE = 'phone',
  EMAIL = 'email',
  WHATSAPP = 'whatsapp',
  INSTAGRAM = 'instagram',
  FACEBOOK = 'facebook',
  TELEGRAM = 'telegram',
  OTHER = 'other',
}

/**
 * Entidad ContactMethod
 * 
 * Representa los diferentes métodos de contacto de una persona.
 * Una persona puede tener múltiples formas de contacto (teléfono, email, redes sociales, etc.)
 * Útil para gestionar la comunicación con clientes de la barbería.
 * 
 * @entity contact_method
 */
@Entity('contact_method')
export class ContactMethod {
  /**
   * Identificador único del método de contacto
   * Generado automáticamente de forma incremental
   */
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  /**
   * ID de la persona asociada
   * Clave foránea hacia la tabla person
   */
  @Column({
    type: 'bigint',
    nullable: false,
  })
  person_id: number;

  /**
   * Tipo de método de contacto
   * Valores: phone, email, whatsapp, instagram, facebook, telegram, other
   */
  @Column({
    type: 'enum',
    enum: ContactMethodType,
    nullable: false,
  })
  type: ContactMethodType;

  /**
   * Valor del método de contacto
   * Puede ser: número de teléfono, email, usuario de red social, etc.
   * 
   * Ejemplos:
   * - phone: "+57 300 123 4567"
   * - email: "cliente@example.com"
   * - whatsapp: "+57 300 123 4567"
   * - instagram: "@usuario_instagram"
   * - facebook: "nombre.usuario"
   */
  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
  })
  value: string;

  /**
   * Etiqueta descriptiva del método de contacto (opcional)
   * Ejemplos: "Personal", "Trabajo", "Casa", "Principal"
   */
  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  label?: string;

  /**
   * Indica si este es el método de contacto preferido
   * Solo un método puede ser preferido por tipo
   */
  @Column({
    type: 'boolean',
    default: false,
    nullable: false,
  })
  is_preferred: boolean;

  /**
   * Indica si el método de contacto está verificado
   * Útil para confirmar que el contacto es válido
   */
  @Column({
    type: 'boolean',
    default: false,
    nullable: false,
  })
  is_verified: boolean;

  /**
   * Estado del método de contacto
   * true = activo, false = inactivo
   */
  @Column({
    type: 'boolean',
    default: true,
    nullable: false,
  })
  is_active: boolean;

  /**
   * Notas adicionales sobre el método de contacto (opcional)
   * Ejemplo: "Disponible solo después de las 6pm", "No llamar, solo WhatsApp"
   */
  @Column({
    type: 'text',
    nullable: true,
  })
  notes?: string;

  /**
   * Fecha de creación del registro
   * Se establece automáticamente al crear la entidad
   */
  @CreateDateColumn({
    type: 'datetime',
    precision: 6,
    default: () => 'CURRENT_TIMESTAMP(6)',
  })
  created_at: Date;

  /**
   * Fecha de última actualización del registro
   * Se actualiza automáticamente cada vez que se modifica la entidad
   */
  @UpdateDateColumn({
    type: 'datetime',
    precision: 6,
    default: () => 'CURRENT_TIMESTAMP(6)',
    onUpdate: 'CURRENT_TIMESTAMP(6)',
  })
  updated_at: Date;

  /**
   * Relación muchos a uno con Person
   * Múltiples métodos de contacto pueden pertenecer a una persona
   */
  @ManyToOne(() => Person, (person) => person.contactMethods, {
    onDelete: 'CASCADE', // Si se elimina la persona, se eliminan sus métodos de contacto
  })
  @JoinColumn({ name: 'person_id' })
  person: Person;

  /**
   * Getter para verificar si el contacto está activo
   * @returns true si está activo, false en caso contrario
   */
  get active(): boolean {
    return this.is_active;
  }

  /**
   * Getter para verificar si es el método preferido
   * @returns true si es preferido, false en caso contrario
   */
  get preferred(): boolean {
    return this.is_preferred;
  }

  /**
   * Getter para verificar si está verificado
   * @returns true si está verificado, false en caso contrario
   */
  get verified(): boolean {
    return this.is_verified;
  }

  /**
   * Formatea el valor según el tipo de contacto
   * @returns Valor formateado para mostrar
   */
  get formattedValue(): string {
    switch (this.type) {
      case ContactMethodType.PHONE:
      case ContactMethodType.WHATSAPP:
        return this.value; // Podrías agregar formato de teléfono aquí
      case ContactMethodType.EMAIL:
        return this.value.toLowerCase();
      case ContactMethodType.INSTAGRAM:
        return `@${this.value.replace('@', '')}`;
      case ContactMethodType.FACEBOOK:
        return this.value;
      default:
        return this.value;
    }
  }
}
