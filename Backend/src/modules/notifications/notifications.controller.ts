import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetNotificationsDto } from './dto/get-notifications.dto';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get()
  list(
    @CurrentUser() user: { id?: string; sub?: string },
    @Query() query: GetNotificationsDto,
  ) {
    return this.notificationsService.findForUser(
      user.id ?? user.sub!,
      query,
    );
  }

  @Get('unread-count')
  unreadCount(@CurrentUser() user: { id?: string; sub?: string }) {
    return this.notificationsService.getUnreadCount(
      user.id ?? user.sub!,
    );
  }

  @Get(':id')
  getOne(
    @CurrentUser() user: { id?: string; sub?: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.notificationsService.findOneForUser(
      id,
      user.id ?? user.sub!,
    );
  }

  @Patch('read-all')
  markAllRead(@CurrentUser() user: { id?: string; sub?: string }) {
    return this.notificationsService.markAllRead(
      user.id ?? user.sub!,
    );
  }

  @Patch(':id/read')
  markRead(
    @CurrentUser() user: { id?: string; sub?: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.notificationsService.markRead(
      id,
      user.id ?? user.sub!,
    );
  }
}
