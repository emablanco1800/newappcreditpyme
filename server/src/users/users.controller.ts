import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Patch,
  HttpCode,
  HttpStatus,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiResponse,
  ApiOperation,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { UserService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/response-user.dto';
import { CompanyService } from 'src/companies/companies.service';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly companyService: CompanyService,
  ) {}

  // GET ALL
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({
    status: 200,
    description: 'List of all users',
    type: [UserResponseDto],
  })
  async findAll() {
    return this.userService.findAll();
  }

  // users.controller.ts - agregar endpoint
@Get('email/:email')
async findOneByEmail(@Param('email') email: string) {
  const user = await this.userService.findOneByEmail(email);
  if (!user) throw new NotFoundException('User not found');
  return user;
}


 @Get(':userId/company')
  async getUserCompany(@Param('userId') userId: string) {
    console.log('🔍 Buscando compañía para usuario:', userId); // Debug
    
    try {
      // 1. Obtener el usuario
      const user = await this.userService.findOne(userId);
      console.log('👤 Usuario encontrado:', user); // Debug
      
      // 2. Verificar si tiene companyId
      if (!user.companyId) {
        console.log('❌ Usuario no tiene companyId'); // Debug
        throw new NotFoundException('El usuario no tiene una compañía asociada');
      }

      console.log('🏢 CompanyId del usuario:', user.companyId); // Debug
      
      // 3. Obtener la compañía
      const company = await this.companyService.findOne(user.companyId);
      console.log('✅ Compañía encontrada:', company); // Debug
      
      return company;
    } catch (error) {
      console.error('💥 Error en getUserCompany:', error); // Debug
      
      if (error instanceof NotFoundException) {
        throw error;
      }
      
      // Si es otro tipo de error, verificar si es porque la compañía no existe
      if (error?.status === 404) {
        throw new NotFoundException('No se encontró la compañía asociada al usuario');
      }
      
      throw new NotFoundException('Error al buscar la compañía del usuario');
    }
  }

  // GET ONE
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'UUID of the user',
    example: 'a4a7e8c4-91d4-4c6e-9a8a-7c77a67ad0b9',
  })
  @ApiResponse({
    status: 200,
    description: 'User found',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'User not found',
        error: 'Not Found',
      },
    },
  })
  async findOne(@Param('id') id: string) {
    const user = await this.userService.findOne(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  // UPDATE
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update user data' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'UUID of the user to update',
  })
  @ApiBody({
    description: 'User fields to update',
    examples: {
      example: {
        summary: 'Example update',
        value: {
          firstName: 'Ailén',
          lastName: 'García',
          mobilePhone: '1133445566',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    try {
      const updatedUser = await this.userService.update(id, dto);
      return updatedUser;
    } catch (error) {
      console.error('Error updating user:', error); // log del error real
      throw error; // deja que Axios reciba el error real
    }
  }

  // DELETE
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete user' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'UUID of the user to delete',
  })
  @ApiResponse({
    status: 200,
    description: 'User deleted successfully',
    schema: {
      example: {
        message: 'User deleted successfully',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async remove(@Param('id') id: string) {
    const deleted = await this.userService.remove(id);
    if (!deleted) throw new NotFoundException('User not found');
    return { message: 'User deleted successfully' };
  }
}
