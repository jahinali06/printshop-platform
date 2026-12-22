import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import { MailService } from './mail.service';
import { EmailsService } from './emails.service';
import { UnsubscribeController } from './unsubscribe.controller';

/** Email sending, available everywhere in the API. */
@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.get<string>('JWT_SECRET') }),
    }),
  ],
  controllers: [UnsubscribeController],
  providers: [PrismaService, MailService, EmailsService],
  exports: [MailService, EmailsService],
})
export class MailModule {}
