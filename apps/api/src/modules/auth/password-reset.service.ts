import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../../common/prisma.service';
import { MailService } from '../../common/mail/mail.service';
import { EmailsService } from '../../common/mail/emails.service';

const hash = (token: string) => createHash('sha256').update(token).digest('hex');
const ONE_HOUR = 60 * 60 * 1000;

/** "Forgot password?": emails a one-time link that works for an hour. */
@Injectable()
export class PasswordResetService {
  constructor(private prisma: PrismaService, private mail: MailService, private config: ConfigService, private emails: EmailsService) {}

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
      await this.mail.sendBranded(user.email, 'Reset your PrintBasket password', {
        preview: 'Choose a new password for your PrintBasket account. The link works for one hour.',
        heading: 'Reset your password',
        greeting: `Hello${user.firstName ? ' ' + user.firstName : ''},`,
        paragraphs: [
          'We received a request to reset the password for your PrintBasket account. Click the button below to choose a new one.',
        ],
        button: { label: 'Choose a new password', url: link },
        note: "This link works for one hour and can only be used once. If you didn't ask to reset your password, you can ignore this email and your password will stay the same.",
      });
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
    this.emails.passwordChanged(user);
    return { reset: true };
  }
}
