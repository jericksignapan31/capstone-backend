import { Injectable, Inject } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AuditLog, AuditAction } from './entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @Inject('AUDIT_REPOSITORY')
    private auditRepository: Repository<AuditLog>,
  ) {}

  async logAction(
    action: AuditAction,
    entityType: string,
    entityId: string,
    performedBy: string,
    changes?: Record<string, any>,
    description?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLog> {
    const auditLog = this.auditRepository.create({
      action,
      entityType,
      entityId,
      performedBy,
      changes,
      description,
      ipAddress,
      userAgent,
    });

    return this.auditRepository.save(auditLog);
  }

  async getAuditLogs(
    entityType?: string,
    entityId?: string,
  ): Promise<AuditLog[]> {
    const query = this.auditRepository
      .createQueryBuilder('audit')
      .leftJoinAndSelect('audit.performedByUser', 'user')
      .orderBy('audit.performedAt', 'DESC');

    if (entityType) {
      query.andWhere('audit.entityType = :entityType', { entityType });
    }

    if (entityId) {
      query.andWhere('audit.entityId = :entityId', { entityId });
    }

    return query.getMany();
  }

  async getUserAuditLogs(userId: string): Promise<AuditLog[]> {
    return this.auditRepository.find({
      where: { performedBy: userId },
      relations: ['performedByUser'],
      order: { performedAt: 'DESC' },
    });
  }
}
