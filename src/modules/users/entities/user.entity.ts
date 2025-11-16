import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Role } from '../enum/role.enum';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  userId: string;

  @Column('text')
  userName: string;

  @Column('text', { unique: true })
  email: string;

  @Column('text')
  password: string;

  @Column('text')
  firstName: string;

  @Column('text')
  lastName: string;

  @Column('text', { nullable: true })
  middleName?: string;

  @Column('boolean', { default: false })
  isSuperUser?: boolean;

  @Column('boolean', { default: false })
  isStaff?: boolean;

  @Column('boolean', { default: true })
  isActive?: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  userCreated?: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  userUpdated?: Date;

  @Column('text', { nullable: true })
  contactNumber?: string;

  @Column({
    type: 'enum',
    enum: Role,
  })
  role: Role;

  @Column('text')
  department: string;

  @Column('text')
  campus: string;
}
