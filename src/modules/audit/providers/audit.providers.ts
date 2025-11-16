import { DataSource } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';

export const auditProviders = [
  {
    provide: 'AUDIT_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(AuditLog),
    inject: ['DATA_SOURCE'],
  },
];
