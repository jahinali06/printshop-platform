import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../common/prisma.service';
import { AuthService } from './auth.service';
import { EmailsService } from '../../common/mail/emails.service';

export type OAuthProvider = 'google' | 'github';

interface ProviderProfile {
  id: string;
  email: string;
  emailVerified: boolean;
  firstName: string | null;
  lastName: string | null;
}

/**
 * "Continue with Google / GitHub". Needs an app registered with each provider; put its
 * keys in apps/api/.env as GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET and
 * GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET. The redirect address to give the provider is
 * <API address>/api/auth/oauth/google/callback (or .../github/callback).
 */
@Injectable()
export class OAuthService {
  private readonly logger = new Logger('OAuth');

  constructor(
    private config: ConfigService,
    private jwt: JwtService,
    private prisma: PrismaService,
    private auth: AuthService,
    private emails: EmailsService,
  ) {}

  private keys(provider: OAuthProvider) {
    const p = provider.toUpperCase();
    const id = this.config.get<string>(`${p}_CLIENT_ID`);
    const secret = this.config.get<string>(`${p}_CLIENT_SECRET`);
    return id && secret ? { id, secret } : null;
  }

  isConfigured(provider: OAuthProvider) {
    return this.keys(provider) !== null;
  }

  get frontendUrl() {
    return this.config.get<string>('FRONTEND_URL', 'http://localhost:3000');
  }

  private callbackUrl(provider: OAuthProvider) {
    const api = this.config.get<string>('API_URL', `http://localhost:${this.config.get<string>('PORT', '3001')}`);
    return `${api}/api/auth/oauth/${provider}/callback`;
  }

  /** Where to send the browser to start signing in. `next` is the page to return to afterwards. */
  async authorizeUrl(provider: OAuthProvider, next: string) {
    const keys = this.keys(provider)!;
    // The state is signed and short-lived, so the callback can trust it came from us.
    const state = await this.jwt.signAsync({ p: provider, next, n: randomBytes(8).toString('hex') }, { expiresIn: '10m' });
    if (provider === 'google') {
      const q = new URLSearchParams({
        client_id: keys.id,
        redirect_uri: this.callbackUrl(provider),
        response_type: 'code',
        scope: 'openid email profile',
        state,
        prompt: 'select_account',
      });
      return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
    }
    const q = new URLSearchParams({ client_id: keys.id, redirect_uri: this.callbackUrl(provider), scope: 'read:user user:email', state });
    return `https://github.com/login/oauth/authorize?${q}`;
  }

  /** Finishes signing in: returns our own tokens and the page to go back to. */
  async finish(provider: OAuthProvider, code: string, state: string, userAgent?: string) {
    let next = '/dashboard';
    try {
      const s = await this.jwt.verifyAsync<{ p: string; next: string }>(state);
      if (s.p !== provider) throw new Error('provider');
      next = s.next;
    } catch {
      throw new BadRequestException('expired');
    }
    const profile = provider === 'google' ? await this.googleProfile(code) : await this.githubProfile(code);
    const user = await this.findOrCreateUser(provider, profile);
    const tokens = await this.auth.login(user, userAgent);
    return { tokens, next };
  }

  private async findOrCreateUser(provider: OAuthProvider, profile: ProviderProfile) {
    const idField = provider === 'google' ? 'googleId' : 'githubId';
    let user = await this.prisma.user.findFirst({ where: { [idField]: profile.id } });
    if (!user) {
      if (!profile.emailVerified) throw new BadRequestException('unverified');
      const email = profile.email.toLowerCase();
      const existing = await this.prisma.user.findUnique({ where: { email } });
      if (existing) {
        // Same verified email as an existing account: link them.
        user = await this.prisma.user.update({ where: { id: existing.id }, data: { [idField]: profile.id } });
      } else {
        user = await this.prisma.user.create({
          data: {
            email,
            // They sign in with the provider; this random password can be replaced with "Forgot password?".
            password: await bcrypt.hash(randomBytes(32).toString('hex'), 10),
            firstName: profile.firstName,
            lastName: profile.lastName,
            role: 'CUSTOMER',
            [idField]: profile.id,
          },
        });
        this.emails.welcome(user);
      }
    }
    if (user.status !== 'ACTIVE') throw new BadRequestException('closed');
    return user;
  }

  private async googleProfile(code: string): Promise<ProviderProfile> {
    const keys = this.keys('google')!;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: keys.id,
        client_secret: keys.secret,
        redirect_uri: this.callbackUrl('google'),
        grant_type: 'authorization_code',
      }),
    });
    const token = (await tokenRes.json()) as { access_token?: string };
    if (!token.access_token) throw this.failed('Google token exchange failed');
    const me = (await (
      await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${token.access_token}` } })
    ).json()) as { sub?: string; email?: string; email_verified?: boolean; given_name?: string; family_name?: string };
    if (!me.sub || !me.email) throw this.failed('Google profile had no email');
    return { id: me.sub, email: me.email, emailVerified: !!me.email_verified, firstName: me.given_name ?? null, lastName: me.family_name ?? null };
  }

  private async githubProfile(code: string): Promise<ProviderProfile> {
    const keys = this.keys('github')!;
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: keys.id, client_secret: keys.secret, code, redirect_uri: this.callbackUrl('github') }),
    });
    const token = (await tokenRes.json()) as { access_token?: string };
    if (!token.access_token) throw this.failed('GitHub token exchange failed');
    const headers = { Authorization: `Bearer ${token.access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'PrintBasket' };
    const me = (await (await fetch('https://api.github.com/user', { headers })).json()) as { id?: number; name?: string | null };
    const emails = (await (await fetch('https://api.github.com/user/emails', { headers })).json()) as Array<{ email: string; primary: boolean; verified: boolean }>;
    const primary = Array.isArray(emails) ? emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified) : undefined;
    if (!me.id || !primary) throw this.failed('GitHub account had no verified email');
    const [firstName, ...rest] = (me.name ?? '').trim().split(/\s+/);
    return { id: String(me.id), email: primary.email, emailVerified: true, firstName: firstName || null, lastName: rest.join(' ') || null };
  }

  private failed(reason: string) {
    this.logger.warn(reason);
    return new BadRequestException('failed');
  }
}
