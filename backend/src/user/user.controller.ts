import { Controller, Get, Put, Body, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private userService: UserService) {}

  @Get('profile')
  async getProfile(@CurrentUser('id') userId: number) {
    return this.userService.findById(userId);
  }

  @Put('profile')
  async updateProfile(
    @CurrentUser('id') userId: number,
    @Body() data: { avatar?: string; company?: string; phone?: string },
  ) {
    return this.userService.updateProfile(userId, data);
  }

  @Get(':id')
  async getUser(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findById(id);
  }
}
