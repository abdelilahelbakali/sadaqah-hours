import { Controller, Get, Post, Param, Body, Query, Request } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { MessagesService } from './messages.service';

@ApiTags('messages')
@Controller('messages')
export class MessagesController {
  constructor(private readonly svc: MessagesService) {}

  @ApiOkResponse({ description: 'OK' })
  @Post()
  async post(@Request() req, @Body() data: any) {
    return this.svc.postMessage(req.user?.id ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('conversations')
  async conversations(@Request() req) {
    return this.svc.listMyConversations(req.user?.id ?? 'dev-user');
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('threads/me')
  async threadsAlias(@Request() req) {
    return this.svc.listMyConversations(req.user?.id ?? 'dev-user');
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('conversations/:id')
  async conversation(@Param('id') id: string, @Request() req, @Query('limit') limit?: string) {
    const n = Number.isFinite(Number(limit)) ? Number(limit) : 50;
    return this.svc.getConversation(req.user?.id ?? 'dev-user', id, n);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('thread/:matchId')
  async threadByMatch(@Param('matchId') matchId: string, @Request() req, @Query('limit') limit?: string) {
    const n = Number.isFinite(Number(limit)) ? Number(limit) : 50;
    return this.svc.getThreadByMatch(req.user?.id ?? 'dev-user', matchId, n);
  }

  @ApiOkResponse({ description: 'OK' })
  @Post('conversations/:id/read')
  async markRead(@Param('id') id: string, @Request() req) {
    return this.svc.markRead(req.user?.id ?? 'dev-user', id);
  }
}