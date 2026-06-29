import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { ClsService } from 'nestjs-cls';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly cls: ClsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    
    // Default to system or anonymous if not authenticated yet
    const userId = request.user?.userId || 'SYSTEM';
    const tenantId = request.user?.tenantId || 'SYSTEM';
    const ipAddress = request.ip || request.connection.remoteAddress || 'UNKNOWN';

    this.cls.set('userId', userId);
    this.cls.set('tenantId', tenantId);
    this.cls.set('ipAddress', ipAddress);

    return next.handle();
  }
}
