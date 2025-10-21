import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Person } from './Person';

/**
 * Estados posibles para un usuario en el sistema
 */
export enum UserStatus {
  ACTIVE = 1,
  INACTIVE = 2,
  SUSPENDED = 3,
  PENDING = 4,
}

/**
 * Entidad User
 * 
 * Representa una cuenta de usuario en el sistema con autenticación.
 * Se relaciona con Person mediante una relación uno a uno.
 * Incluye funcionalidad de hash de contraseñas con bcrypt.
 * 
 * @entity user
 */
@Entity('user')
export class User {
  /**
   * Identificador único del usuario
   * Generado automáticamente de forma incremental
   */
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  /**
   * ID de la persona asociada a este usuario
   * Clave foránea hacia la tabla person
   */
  @Column({
    type: 'bigint',
    unique: true,
    nullable: false,
  })
  person_id: number;

  /**
   * Email único del usuario
   * Se utiliza como identificador para el login
   * Campo único e indexado
   */
  @Column({
    type: 'varchar',
    length: 150,
    unique: true,
    nullable: false,
  })
  email: string;

  /**
   * Contraseña hasheada del usuario
   * Se hashea automáticamente antes de guardar usando bcrypt
   * Nunca se debe exponer en las respuestas de la API
   */
  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    select: false, // No se incluye en las consultas por defecto
  })
  password: string;

  /**
   * Estado del usuario en el sistema
   * Valores posibles: 1=Activo, 2=Inactivo, 3=Suspendido, 4=Pendiente
   */
  @Column({
    type: 'int',
    default: 1, // UserStatus.ACTIVE
    nullable: false,
  })
  status: UserStatus;

  /**
   * Fecha de creación de la cuenta
   * Se establece automáticamente al crear el usuario
   */
  @CreateDateColumn({
    type: 'datetime',
    precision: 6,
    default: () => 'CURRENT_TIMESTAMP(6)',
  })
  created_at: Date;

  /**
   * Fecha de última actualización de la cuenta
   * Se actualiza automáticamente cada vez que se modifica el usuario
   */
  @UpdateDateColumn({
    type: 'datetime',
    precision: 6,
    default: () => 'CURRENT_TIMESTAMP(6)',
    onUpdate: 'CURRENT_TIMESTAMP(6)',
  })
  updated_at: Date;

  /**
   * Relación uno a uno con Person
   * Un usuario pertenece a una persona
   */
  @OneToOne(() => Person, (person) => person.user, {
    eager: true, // Carga automáticamente los datos de person al consultar user
    onDelete: 'CASCADE', // Si se elimina la persona, se elimina el usuario
  })
  @JoinColumn({ name: 'person_id' })
  person: Person;

  /**
   * Hook que se ejecuta antes de insertar un nuevo usuario
   * Hashea la contraseña usando bcrypt con 10 rondas de salt
   */
  @BeforeInsert()
  async hashPasswordBeforeInsert(): Promise<void> {
    if (this.password) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }
  }

  /**
   * Hook que se ejecuta antes de actualizar un usuario
   * Solo hashea la contraseña si fue modificada
   */
  @BeforeUpdate()
  async hashPasswordBeforeUpdate(): Promise<void> {
    // Solo hashear si la contraseña fue modificada y no está ya hasheada
    if (this.password && !this.password.startsWith('$2b$')) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }
  }

  /**
   * Método para comparar una contraseña en texto plano con el hash almacenado
   * 
   * @param plainPassword - Contraseña en texto plano a verificar
   * @returns Promise<boolean> - true si la contraseña coincide, false en caso contrario
   * 
   * @example
   * const isValid = await user.comparePassword('miPassword123');
   */
  async comparePassword(plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, this.password);
  }

  /**
   * Getter para verificar si el usuario está activo
   * @returns true si el estado es ACTIVE, false en caso contrario
   */
  get isActive(): boolean {
    return this.status === UserStatus.ACTIVE;
  }
}
