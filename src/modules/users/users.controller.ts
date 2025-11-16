import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-users.dto';
import { UpdateUserDto } from './dto/update-users.dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CampusGuard } from '../../common/guards/campus.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from './enum/role.enum';
import { ApiBearerAuth } from '@nestjs/swagger';
@ApiBearerAuth()
@Controller('users')
@UseGuards(AuthGuard, RolesGuard, CampusGuard)
export class UsersController {
  constructor(private userService: UsersService) {}

  @Get()
  @Roles(Role.SuperAdmin, Role.CampusAdmin, Role.Faculty, Role.LabTech)
  findAll(@CurrentUser() currentUser: User): Promise<User[]> {
    return this.userService.findAll(currentUser);
  }

  @Get(':id')
  @Roles(Role.SuperAdmin, Role.CampusAdmin, Role.Faculty, Role.LabTech)
  findOne(
    @Param('id') userId: string,
    @CurrentUser() currentUser: User,
  ): Promise<User | null> {
    return this.userService.findOne(userId, currentUser);
  }

  @Post()
  @Roles(Role.SuperAdmin, Role.CampusAdmin)
  async create(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser() currentUser: User,
  ): Promise<User> {
    return this.userService.create(createUserDto, currentUser);
  }

  @Patch(':id')
  @Roles(Role.SuperAdmin, Role.CampusAdmin, Role.Faculty, Role.LabTech)
  update(
    @Param('id') userId: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() currentUser: User,
  ) {
    return this.userService.update(userId, updateUserDto, currentUser);
  }

  @Patch(':id/deactivate')
  @Roles(Role.SuperAdmin, Role.CampusAdmin)
  deactivate(@Param('id') userId: string, @CurrentUser() currentUser: User) {
    return this.userService.deactivate(userId, currentUser);
  }

  @Patch(':id/activate')
  @Roles(Role.SuperAdmin, Role.CampusAdmin)
  activate(@Param('id') userId: string, @CurrentUser() currentUser: User) {
    return this.userService.activate(userId, currentUser);
  }

  @Delete(':id')
  @Roles(Role.SuperAdmin)
  remove(@Param('id') userId: string, @CurrentUser() currentUser: User) {
    return this.userService.remove(userId, currentUser);
  }

  @Get(':id/audit-logs')
  @Roles(Role.SuperAdmin, Role.CampusAdmin)
  getAuditLogs(@Param('id') userId: string, @CurrentUser() currentUser: User) {
    return this.userService.getAuditLogs(userId, currentUser);
  }
}
