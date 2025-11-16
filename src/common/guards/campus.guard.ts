import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Role } from '../../modules/users/enum/role.enum';
import { RequestWithUser } from '../interfaces/request-with-user.interface';

@Injectable()
export class CampusGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;
    const targetUserId = request.params.id;

    // SuperAdmin can access all campuses
    if (user.role === Role.SuperAdmin) {
      return true;
    }

    // CampusAdmin can only manage users within their campus
    if (user.role === Role.CampusAdmin) {
      // If creating a user, check if the campus matches
      if (request.method === 'POST' && request.body) {
        const body = request.body as { campus?: string };
        if (body.campus && body.campus !== user.campus) {
          throw new ForbiddenException(
            'Campus Admin can only create users in their own campus',
          );
        }
      }
      // For update/delete operations, the service will handle campus validation
      return true;
    }

    // Faculty and LabTech can only view/update their own profile
    if (user.role === Role.Faculty || user.role === Role.LabTech) {
      if (targetUserId && targetUserId !== user.userId) {
        throw new ForbiddenException('You can only access your own profile');
      }
      return true;
    }

    return false;
  }
}
