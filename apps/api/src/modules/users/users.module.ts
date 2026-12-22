import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AccountController } from './account.controller';
import { AccountService } from './account.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [AccountController, UsersController],
  providers: [UsersService, AccountService, PrismaService],
  exports: [UsersService],
})
export class UsersModule {}
