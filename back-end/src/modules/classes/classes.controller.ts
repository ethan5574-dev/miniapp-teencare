import { Controller, Post, Get, Param, Body, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { DayOfWeek } from '../../entities/class.entity';

@ApiTags('Classes')
@Controller('classes')
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo lớp học mới' })
  create(@Body() dto: CreateClassDto) {
    return this.classesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách lớp (có thể lọc theo ngày)' })
  @ApiQuery({ name: 'day', required: false, enum: DayOfWeek })
  findAll(@Query('day') day?: DayOfWeek) {
    return this.classesService.findAll(day);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết lớp học' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.classesService.findOne(id);
  }
}
