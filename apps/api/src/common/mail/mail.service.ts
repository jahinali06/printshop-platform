import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

/**
 * Sends emails through the SMTP server set in apps/api/.env (SMTP_HOST, SMTP_PORT,
 * SMTP_USER, SMTP_PASSWORD, SMTP_FROM). Until real details are filled in, emails are
 * not sent: they are written to the API's terminal instead, so links can still be used
 * while testing.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger('Email');
  private transporter: nodemailer.Transporter | null = null;

  constructor(private config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST');
    if (host && host !== 'smtp.example.com') {
      const port = Number(this.config.get<string>('SMTP_PORT', '587'));
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user: this.config.get<string>('SMTP_USER'), pass: this.config.get<string>('SMTP_PASSWORD') },
      });
    }
  }

  get isConfigured() {
    return this.transporter !== null;
  }

  async send(to: string, subject: string, text: string) {
    if (!this.transporter) {
      this.logger.warn(`Email is not set up, so this was not sent. To: ${to} | ${subject}\n${text}`);
      return;
    }
    try {
      await this.transporter.sendMail({
        from: this.config.get<string>('SMTP_FROM', 'noreply@printbaskets.co.uk'),
        to,
        subject,
        text,
      });
    } catch (error) {
      this.logger.error(`Could not send "${subject}" to ${to}: ${(error as Error).message}`);
    }
  }
}
