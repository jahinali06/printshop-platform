import { Controller, Post, Get, Body, UseGuards, Request, HttpCode, HttpStatus, Param, Query, Res, NotFoundException, Headers } from '@nestjs/common';
import type { Response } from 'express';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/password-reset.dto';
import { PasswordResetService } from './password-reset.service';
import { OAuthProvider, OAuthService } from './oauth.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';

@ApiTags('authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService,
    private readonly passwordReset: PasswordResetService,
    private readonly oauth: OAuthService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async register(@Body() registerDto: RegisterDto, @Headers('user-agent') userAgent?: string) {
    return this.authService.register(registerDto, userAgent);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(LocalAuthGuard)
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Request() req: any, @Body() loginDto: LoginDto) {
    return this.authService.login(req.user, req.headers['user-agent']);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Email a link to reset the password' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.passwordReset.requestReset(dto.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set a new password using the emailed link' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.passwordReset.resetPassword(dto.token, dto.password);
  }

  @Get('oauth/:provider')
  @ApiOperation({ summary: 'Start signing in with Google or GitHub' })
  async oauthStart(@Param('provider') provider: string, @Query('next') next: string | undefined, @Res() res: Response) {
    const p = this.provider(provider);
    const back = next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
    if (!this.oauth.isConfigured(p)) {
      return res.redirect(`${this.oauth.frontendUrl}/login?oauth=not-configured&provider=${p}`);
    }
    return res.redirect(await this.oauth.authorizeUrl(p, back));
  }

  @Get('oauth/:provider/callback')
  @ApiOperation({ summary: 'Google / GitHub send the browser back here' })
  async oauthCallback(
    @Param('provider') provider: string,
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Res() res: Response,
    @Headers('user-agent') userAgent?: string,
  ) {
    const p = this.provider(provider);
    const site = this.oauth.frontendUrl;
    if (!code || !state) return res.redirect(`${site}/login?oauth=cancelled&provider=${p}`);
    try {
      const { tokens, next } = await this.oauth.finish(p, code, state, userAgent);
      // Tokens go in the # part of the address, which browsers never send to servers or logs.
      const hash = new URLSearchParams({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, next });
      return res.redirect(`${site}/auth/callback#${hash}`);
    } catch (error) {
      const reason = (error as Error).message;
      const known = ['expired', 'unverified', 'closed'].includes(reason) ? reason : 'failed';
      return res.redirect(`${site}/login?oauth=${known}&provider=${p}`);
    }
  }

  private provider(name: string): OAuthProvider {
    if (name !== 'google' && name !== 'github') throw new NotFoundException();
    return name;
  }
}
