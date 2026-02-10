import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/response-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateUserDto) {
    try {
      const hashedPassword = await bcrypt.hash(data.password, 10);

      const user = await this.prisma.user.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: hashedPassword,
          dni: data.dni || null, // si no hay dni, Prisma recibe null
        },
      });

      return user;
    } catch (error: any) {
      console.error('Prisma create user error:', error);
      if (error.code === 'P2002') {
        throw new BadRequestException(
          `El campo único ya existe: ${error.meta?.target}`,
        );
      }
      throw new InternalServerErrorException('Error creating user');
    }
  }

  async findAll() {
    try {
      return await this.prisma.user.findMany();
    } catch {
      throw new InternalServerErrorException('Error fetching users');
    }
  }

  // users.service.ts
async findCompanyByUserId(userId: string) {
  try {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true } // Asumiendo que tienes relación company en User
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (!user.company) {
      throw new NotFoundException('El usuario no tiene una compañía asociada');
    }

    return user.company;
  } catch (error) {
    if (error instanceof NotFoundException) {
      throw error;
    }
    throw new InternalServerErrorException('Error al buscar la compañía del usuario');
  }
}



  async findOne(id: string) {
    console.log('🔎 Buscando usuario con ID:', id); // Debug
    
    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          firstName: true,
          lastName:true,
          mobilePhone: true,
          email: true,
          dni: true,
          role: true,
          jobTitle: true,
          companyId: true,
          address: true,
          city:true,
          province:true,
          createdAt: true,
          updatedAt: true,
        }
      });

      console.log('📋 Resultado de búsqueda de usuario:', user); // Debug

      if (!user) {
        console.log('❌ Usuario no encontrado en BD'); // Debug
        throw new NotFoundException('User not found');
      }

      return user;
    } catch (error) {
      console.error('💥 Error en UserService.findOne:', error); // Debug
      
      if (error instanceof NotFoundException) {
        throw error;
      }
      
      throw new InternalServerErrorException('Error fetching user');
    }
  }

  async update(id: string, data: UpdateUserDto) {
    await this.findOne(id);
    try {
      const updatedUser = await this.prisma.user.update({
        where: { id },
        data,
      });
      return this.toUserResponseDto(updatedUser);
    } catch (error: any) {
      if (error.code === 'P2002')
        throw new BadRequestException('Email or DNI already exists');
      console.error('Prisma update error:', error);
      throw new InternalServerErrorException('Error updating user');
    }
  }

  async remove(id: string) {
    await this.findOne(id);
    try {
      await this.prisma.user.delete({ where: { id } });
      return { message: 'User deleted successfully' };
    } catch {
      throw new InternalServerErrorException('Error deleting user');
    }
  }

  async upsertByEmail(email: string, userData: CreateUserDto) {
    const user = await this.prisma.user.upsert({
      where: { email },
      update: { firstName: userData.firstName },
      create: userData,
    });
    return this.toUserResponseDto(user);
  }

  async findByEmail(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    return user || null;
  }

  private toUserResponseDto(user: any): UserResponseDto {
    const { password, ...userData } = user;
    return userData;
  }

  // users.service.ts - agregar método
async findOneByEmail(email: string) {
  try {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        firstName: true,
        companyId: true,
      }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  } catch (error) {
    if (error instanceof NotFoundException) {
      throw error;
    }
    throw new InternalServerErrorException('Error fetching user');
  }
}
}
