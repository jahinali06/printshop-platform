import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../../common/prisma.service';
import { MailService } from '../../common/mail/mail.service';

const hash = (token: string) => createHash('sha256').update(token).digest('hex');
const ONE_HOUR = 60 * 60 * 1000;

/** "Forgot password?": emails a one-time link that works for an hour. */
@Injectable()
export class PasswordResetService {
  constructor(private prisma: PrismaService, private mail: MailService, private config: ConfigService) {}

  async requestReset(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    // Same answer whether or not the account exists, so nobody can find out who has one.
    if (user && user.status === 'ACTIVE') {
      const token = randomBytes(32).toString('hex');
      await this.prisma.user.update({
        where: { id: user.id },
        data: { passwordResetHash: hash(token), passwordResetExpires: new Date(Date.now() + ONE_HOUR) },
      });
      const site = this.config.get<string>('FRONTEND_URL', 'http://localhost:3000');
      const link = `${site}/reset-password?token=${token}`;
      await this.mail.send(
        user.email,
        'Reset your PrintBaskets password',
        `Hello${user.firstName ? ' ' + user.firstName : ''},\n\nSomeone asked to reset the password for your PrintBaskets account. To choose a new password, open this link within the next hour:\n\n${link}\n\nIf this wasn't you, you can ignore this email and your password will stay the same.\n\nPrintBaskets`,
      );
    }
    return { sent: true };
  }

  async resetPassword(token: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: { passwordResetHash: hash(token), passwordResetExpires: { gt: new Date() }, status: 'ACTIVE' },
    });
    if (!user) throw new BadRequestException('This reset link is invalid or has expired. Please ask for a new one.');
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(password, 10), passwordResetHash: null, passwordResetExpires: null },
    });
    return { reset: true };
  }
}
