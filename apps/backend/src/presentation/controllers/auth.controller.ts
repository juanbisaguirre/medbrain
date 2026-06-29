import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { RegisterUserCommand } from '../../application/auth/commands/register-user.command';
import { LoginCommand } from '../../application/auth/commands/login.command';
import { Role } from 'shared';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('register')
  async register(
    @Body('email') email: string,
    @Body('password') passwordPlain: string,
    @Body('role') role: Role,
    @Body('tenantName') tenantName: string,
  ) {
    const userId = await this.commandBus.execute(
      new RegisterUserCommand(email, passwordPlain, role, tenantName),
    );
    return { message: 'User registered successfully', userId };
  }

  @Post('login')
  async login(
    @Body('email') email: string,
    @Body('password') passwordPlain: string,
  ) {
    const tokens = await this.commandBus.execute(new LoginCommand(email, passwordPlain));
    return tokens;
  }

  // Example of a protected route using Refresh Token
  @UseGuards(AuthGuard('jwt-refresh'))
  @Post('refresh')
  async refresh(@Req() req: any) {
    // In a real app, we would validate the refresh token hash in DB against the one provided,
    // and then issue a new access token.
    return { message: 'Refresh token valid, new token logic to be implemented', user: req.user };
  }
}
