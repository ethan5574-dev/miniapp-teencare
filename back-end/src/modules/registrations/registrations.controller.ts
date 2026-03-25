import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { RegistrationsService } from './registrations.service';
import { CreateRegistrationDto } from './dto/create-registration.dto';

@ApiTags('Registrations')
@Controller()
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Post('classes/:class_id/register')
  @ApiOperation({
    summary: 'Đăng ký học sinh vào lớp (kiểm tra sĩ số, trùng lịch, gói học)',
  })
  register(
    @Param('class_id', ParseIntPipe) classId: number,
    @Body() dto: CreateRegistrationDto,
  ) {
    return this.registrationsService.register(classId, dto);
  }

  @Delete('registrations/:id')
  @ApiOperation({
    summary: 'Hủy đăng ký (>24h hoàn buổi, <24h không hoàn)',
  })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.registrationsService.cancel(id);
  }

  @Get('registrations')
  @ApiOperation({ summary: 'Danh sách đăng ký' })
  findAll() {
    return this.registrationsService.findAll();
  }
}
