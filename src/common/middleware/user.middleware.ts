import { Injectable, NestMiddleware } from '@nestjs/common';
import { Response, NextFunction } from 'express';
import { RequestWithUser } from '../interfaces/request-with-user.interface';
import { UsersService } from '../../modules/users/users.service';

@Injectable()
export class UserMiddleware implements NestMiddleware {
  constructor(private usersService: UsersService) {}

  async use(req: RequestWithUser, res: Response, next: NextFunction) {
    // TODO: Implement proper JWT authentication
    // For now, this is a placeholder that expects a userId in the header
    const userId = req.headers['x-user-id'] as string;

    if (userId) {
      const user = await this.usersService.findOne(userId);
      if (user) {
        req.user = user;
      }
    }

    next();
  }
}
