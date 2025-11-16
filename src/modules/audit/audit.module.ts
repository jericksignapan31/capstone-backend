import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../db/database.module';
import { AuditService } from './audit.service';
import { auditProviders } from './providers/audit.providers';

@Module({
  imports: [DatabaseModule],
  providers: [...auditProviders, AuditService],
  exports: [AuditService],
})
export class AuditModule {}
