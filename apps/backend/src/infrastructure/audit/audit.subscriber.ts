import { DataSource, EntitySubscriberInterface, EventSubscriber, InsertEvent, UpdateEvent, RemoveEvent } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Injectable } from '@nestjs/common';
import { AuditLogEntity } from '../database/entities/audit-log.entity';

@Injectable()
@EventSubscriber()
export class AuditSubscriber implements EntitySubscriberInterface {
  constructor(
    private readonly dataSource: DataSource,
    private readonly cls: ClsService,
  ) {
    this.dataSource.subscribers.push(this);
  }

  // We don't want to audit the AuditLog table itself to avoid infinite loops
  private isAuditable(entityName: string): boolean {
    return entityName !== 'AuditLogEntity';
  }

  async afterInsert(event: InsertEvent<any>) {
    if (!event.entity || !this.isAuditable(event.metadata.name)) return;
    await this.logEvent(event, 'INSERT', null, event.entity);
  }

  async afterUpdate(event: UpdateEvent<any>) {
    if (!event.entity || !this.isAuditable(event.metadata.name)) return;
    await this.logEvent(event, 'UPDATE', event.databaseEntity, event.entity);
  }

  async afterRemove(event: RemoveEvent<any>) {
    if (!event.entity || !this.isAuditable(event.metadata.name)) return;
    await this.logEvent(event, 'DELETE', event.entity, null);
  }

  private async logEvent(event: any, action: string, previousValue: any, newValue: any) {
    // If running outside HTTP request (like migrations or seeders), CLS won't be active
    if (!this.cls.isActive()) return;

    const userId = this.cls.get('userId');
    const tenantId = this.cls.get('tenantId');
    const ipAddress = this.cls.get('ipAddress');

    // Only log if we have a valid tenant context (excluding SYSTEM for now to avoid noise)
    if (tenantId === 'SYSTEM' || !tenantId) return;

    const auditLogRepository = event.manager.getRepository(AuditLogEntity);
    
    // Create audit log instance without triggering another subscriber
    const auditLog = new AuditLogEntity();
    auditLog.action = action;
    auditLog.entityName = event.metadata.name;
    auditLog.entityId = (event.entity?.id || event.databaseEntity?.id || 'UNKNOWN').toString();
    auditLog.previousValue = previousValue ? JSON.stringify(previousValue) : null;
    auditLog.newValue = newValue ? JSON.stringify(newValue) : null;
    auditLog.userId = userId;
    auditLog.tenantId = tenantId;
    auditLog.ipAddress = ipAddress;

    // Use query runner to insert bypassing subscribers (though we check entityName, it's safer)
    await event.manager.save(AuditLogEntity, auditLog, { listeners: false });
  }
}
