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
 * Entidad Professional
 * 
 * Representa las profesiones u oficios de una persona en el sistema.
 * Una persona puede tener múltiples profesiones (barbero, estilista, colorista, etc.)
 * Esta entidad permite registrar el historial de profesiones de cada persona.
 * 
 * @entity professional
 */
@Entity('professional')
export class Professional {
  /**
   * Identificador único de la profesión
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
   * Nombre de la profesión u oficio
   * Ejemplos: Barbero, Estilista, Colorista, Manicurista, etc.
   */
  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  name: string;

  /**
   * Descripción adicional de la profesión (opcional)
   * Puede incluir especialidades, certificaciones, etc.
   */
  @Column({
    type: 'text',
    nullable: true,
  })
  description?: string;

  /**
   * Años de experiencia en esta profesión (opcional)
   * Campo numérico para registrar la experiencia
   */
  @Column({
    type: 'int',
    nullable: true,
  })
  years_of_experience?: number;

  /**
   * Indica si esta es la profesión principal
   * Solo una profesión puede ser principal por persona
   */
  @Column({
    type: 'boolean',
    default: false,
    nullable: false,
  })
  is_primary: boolean;

  /**
   * Estado de la profesión
   * true = activo, false = inactivo
   * Útil para profesiones que ya no ejerce
   */
  @Column({
    type: 'boolean',
    default: true,
    nullable: false,
  })
  is_active: boolean;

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
   * Múltiples profesiones pueden pertenecer a una persona
   */
  @ManyToOne(() => Person, (person) => person.professionals, {
    onDelete: 'CASCADE', // Si se elimina la persona, se eliminan sus profesiones
  })
  @JoinColumn({ name: 'person_id' })
  person: Person;

  /**
   * Getter para verificar si la profesión está activa
   * @returns true si está activa, false en caso contrario
   */
  get active(): boolean {
    return this.is_active;
  }

  /**
   * Getter para verificar si es la profesión principal
   * @returns true si es principal, false en caso contrario
   */
  get primary(): boolean {
    return this.is_primary;
  }
}
