import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Role } from 'shared';

export interface JwtPayload {
  sub: string; // userId
  tenantId: string;
  email: string;
  role: Role;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'super-secret', // TODO: Use ConfigService
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload.tenantId) {
      throw new UnauthorizedException('Tenant not identified in token');
    }
    return { userId: payload.sub, tenantId: payload.tenantId, email: payload.email, role: payload.role };
  }
}
