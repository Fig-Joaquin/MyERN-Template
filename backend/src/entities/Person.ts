import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { User } from './User';
import { Professional } from './Professional';
import { ContactMethod } from './ContactMethod';

/**
 * Entidad Person
 * 
 * Representa los datos personales de una persona en el sistema.
 * Esta entidad se relaciona con User mediante una relación uno a uno.
 * 
 * @entity person
 */
@Entity('person')
export class Person {
  /**
   * Identificador único de la persona
   * Generado automáticamente de forma incremental
   */
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  /**
   * Nombres de la persona
   * Campo requerido con longitud máxima de 100 caracteres
   */
  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  names: string;

  /**
   * Apellidos de la persona
   * Campo requerido con longitud máxima de 100 caracteres
   */
  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  surnames: string;

  /**
   * Identificador profesional único (ej: cédula, DNI, pasaporte)
   * Campo único e indexado para búsquedas rápidas
   * Puede ser null para personas sin identificación registrada
   */
  @Column({
    type: 'bigint',
    unique: true,
    nullable: true,
  })
  professional_id: number | null;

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
   * Relación uno a uno con User
   * Una persona puede tener una cuenta de usuario asociada
   */
  @OneToOne(() => User, (user) => user.person, {
    cascade: true,
  })
  user?: User;

  /**
   * Relación uno a muchos con Professional
   * Una persona puede tener múltiples profesiones
   */
  @OneToMany(() => Professional, (professional) => professional.person, {
    cascade: true,
  })
  professionals?: Professional[];

  /**
   * Relación uno a muchos con ContactMethod
   * Una persona puede tener múltiples métodos de contacto
   */
  @OneToMany(() => ContactMethod, (contactMethod) => contactMethod.person, {
    cascade: true,
  })
  contactMethods?: ContactMethod[];

  /**
   * Getter para obtener el nombre completo
   * @returns Nombres y apellidos concatenados
   */
  get fullName(): string {
    return `${this.names} ${this.surnames}`;
  }
}
