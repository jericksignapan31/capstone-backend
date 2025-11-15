import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/db/database.module';
import { userProviders } from './providers/users.providers';
import { UsersService } from './users.service';

@Module({
  imports: [DatabaseModule],
  providers: [UsersService, ...userProviders],
  exports: [UsersService],
})
export class UsersModule {}
