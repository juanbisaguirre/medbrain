import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';
import { AuthController } from '../../presentation/controllers/auth.controller';
import { RegisterUserHandler } from '../../application/auth/commands/register-user.handler';
import { LoginHandler } from '../../application/auth/commands/login.handler';
import { UserEntity } from '../database/entities/user.entity';
import { TenantEntity } from '../database/entities/tenant.entity';

@Module({
  imports: [
    PassportModule,
    TypeOrmModule.forFeature([UserEntity, TenantEntity]),
    JwtModule.register({}),
  ],
  controllers: [AuthController],
  providers: [JwtStrategy, JwtRefreshStrategy, RegisterUserHandler, LoginHandler],
  exports: [JwtModule],
})
export class AuthModule {}
