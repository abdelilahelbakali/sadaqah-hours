import { Controller, Post, UseGuards, Request, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { MatchService } from './match.service';
import { MatchRequestSchema, MatchResponseSchema } from '@shared/client';

@ApiTags('match')
@Controller('match')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class MatchController {
  constructor(private matchService: MatchService) {}

  @Post()
  @ApiOperation({ summary: 'Find matching professionals for a request' })
  @ApiResponse({ 
    status: 200, 
    description: 'List of matching professionals',
    schema: MatchResponseSchema
  })
  async findMatches(@Request() req, @Body() data: MatchRequestSchema) {
    return this.matchService.findMatches(req.user.id, data);
  }
}
