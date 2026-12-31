import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthModule } from '../auth/auth.module';
import { AuditService } from 'src/common/services/audit.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService, AuditService],
  imports: [AuthModule],
})
export class UsersModule {}
