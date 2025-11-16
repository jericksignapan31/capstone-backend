/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  Inject,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { Role } from './enum/role.enum';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/entities/audit-log.entity';
import { CreateUserDto } from './dto/create-users.dto';
import { UpdateUserDto } from './dto/update-users.dto';

@Injectable()
export class UsersService {
  constructor(
    @Inject('USER_REPOSITORY')
    private userRepository: Repository<User>,
    private auditService: AuditService,
  ) {}

  async findAll(currentUser: User): Promise<User[]> {
    // SuperAdmin can view all users
    if (currentUser.role === Role.SuperAdmin) {
      return this.userRepository.find();
    }

    // CampusAdmin can only view users in their campus
    if (currentUser.role === Role.CampusAdmin) {
      return this.userRepository.find({
        where: { campus: currentUser.campus },
      });
    }

    // Faculty and LabTech can only view their own profile
    return this.userRepository.find({
      where: { userId: currentUser.userId },
    });
  }

  async findOne(userId: string, currentUser?: User): Promise<User | null> {
    const user = await this.userRepository.findOneBy({ userId });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // If no current user, return the user (for internal use)
    if (!currentUser) {
      return user;
    }

    // SuperAdmin can view any user
    if (currentUser.role === Role.SuperAdmin) {
      return user;
    }

    // CampusAdmin can only view users in their campus
    if (currentUser.role === Role.CampusAdmin) {
      if (user.campus !== currentUser.campus) {
        throw new ForbiddenException('You can only view users in your campus');
      }
      return user;
    }

    // Faculty and LabTech can only view their own profile
    if (user.userId !== currentUser.userId) {
      throw new ForbiddenException('You can only view your own profile');
    }

    return user;
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
    });
  }

  async create(userData: CreateUserDto, currentUser: User): Promise<User> {
    // Validate role-based user creation
    this.validateUserCreation(userData.role, currentUser);

    // Check if email already exists
    const existingUser = await this.findOneByEmail(userData.email);
    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    // Create user
    const user = this.userRepository.create({
      ...userData,
      password: hashedPassword,
    });

    const savedUser = await this.userRepository.save(user);

    // Log the action
    await this.auditService.logAction(
      AuditAction.CREATE,
      'User',
      savedUser.userId,
      currentUser.userId,
      { role: savedUser.role, campus: savedUser.campus },
      `Created user ${savedUser.email} with role ${savedUser.role}`,
    );

    return savedUser;
  }

  async update(
    userId: string,
    userData: UpdateUserDto,
    currentUser: User,
  ): Promise<User | null> {
    const targetUser = await this.findOne(userId);

    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    // Validate update permissions
    this.validateUserUpdate(targetUser, currentUser);

    // If updating role, validate
    if (userData.role && userData.role !== targetUser.role) {
      this.validateRoleUpdate(userData.role, currentUser);
    }

    // If password is being updated, hash it
    if (userData.password) {
      userData.password = await bcrypt.hash(userData.password, 10);
    }

    const changes: Record<string, any> = {};
    Object.keys(userData).forEach((key) => {
      if (userData[key] !== targetUser[key]) {
        changes[key] = {
          old: targetUser[key],
          new: userData[key],
        };
      }
    });

    await this.userRepository.update(userId, userData);
    const updatedUser = await this.findOne(userId);

    // Log the action
    await this.auditService.logAction(
      AuditAction.UPDATE,
      'User',
      userId,
      currentUser.userId,
      changes,
      `Updated user ${targetUser.email}`,
    );

    return updatedUser;
  }

  async deactivate(userId: string, currentUser: User): Promise<User> {
    const targetUser = await this.findOne(userId);

    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    // Validate deactivation permissions
    this.validateUserUpdate(targetUser, currentUser);

    await this.userRepository.update(userId, { isActive: false });
    const deactivatedUser = await this.findOne(userId);

    // Log the action
    await this.auditService.logAction(
      AuditAction.DEACTIVATE,
      'User',
      userId,
      currentUser.userId,
      { isActive: false },
      `Deactivated user ${targetUser.email}`,
    );

    return deactivatedUser!;
  }

  async activate(userId: string, currentUser: User): Promise<User> {
    const targetUser = await this.findOne(userId);

    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    // Validate activation permissions
    this.validateUserUpdate(targetUser, currentUser);

    await this.userRepository.update(userId, { isActive: true });
    const activatedUser = await this.findOne(userId);

    // Log the action
    await this.auditService.logAction(
      AuditAction.ACTIVATE,
      'User',
      userId,
      currentUser.userId,
      { isActive: true },
      `Activated user ${targetUser.email}`,
    );

    return activatedUser!;
  }

  async remove(userId: string, currentUser: User): Promise<void> {
    const targetUser = await this.findOne(userId);

    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    // Only SuperAdmin can delete users
    if (currentUser.role !== Role.SuperAdmin) {
      throw new ForbiddenException('Only Super Admin can delete users');
    }

    await this.userRepository.delete(userId);

    // Log the action
    await this.auditService.logAction(
      AuditAction.DELETE,
      'User',
      userId,
      currentUser.userId,
      { email: targetUser.email },
      `Deleted user ${targetUser.email}`,
    );
  }

  async getAuditLogs(userId: string, currentUser: User): Promise<any[]> {
    const targetUser = await this.findOne(userId);

    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    // SuperAdmin and CampusAdmin can view audit logs
    if (
      currentUser.role === Role.SuperAdmin ||
      (currentUser.role === Role.CampusAdmin &&
        targetUser.campus === currentUser.campus)
    ) {
      return this.auditService.getAuditLogs('User', userId);
    }

    throw new ForbiddenException(
      'You do not have permission to view audit logs',
    );
  }

  private validateUserCreation(targetRole: Role, currentUser: User): void {
    // SuperAdmin can create CampusAdmin
    if (currentUser.role === Role.SuperAdmin) {
      if (targetRole === Role.CampusAdmin) {
        return;
      }
      throw new ForbiddenException(
        'Super Admin can only create Campus Admin users',
      );
    }

    // CampusAdmin can create Faculty and LabTech
    if (currentUser.role === Role.CampusAdmin) {
      if (targetRole === Role.Faculty || targetRole === Role.LabTech) {
        return;
      }
      throw new ForbiddenException(
        'Campus Admin can only create Faculty and Lab Technician users',
      );
    }

    throw new ForbiddenException('You do not have permission to create users');
  }

  private validateUserUpdate(targetUser: User, currentUser: User): void {
    // SuperAdmin can update anyone
    if (currentUser.role === Role.SuperAdmin) {
      return;
    }

    // CampusAdmin can only update users in their campus
    if (currentUser.role === Role.CampusAdmin) {
      if (targetUser.campus !== currentUser.campus) {
        throw new ForbiddenException(
          'You can only update users in your campus',
        );
      }
      return;
    }

    // Faculty and LabTech can only update themselves
    if (targetUser.userId !== currentUser.userId) {
      throw new ForbiddenException('You can only update your own profile');
    }
  }

  private validateRoleUpdate(newRole: Role, currentUser: User): void {
    // Only SuperAdmin can change roles
    if (currentUser.role !== Role.SuperAdmin) {
      throw new ForbiddenException('Only Super Admin can change user roles');
    }
  }
}
