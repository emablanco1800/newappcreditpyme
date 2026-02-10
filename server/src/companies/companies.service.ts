import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

@Injectable()
export class CompanyService {
  constructor(private prisma: PrismaService) {}

  // CREATE ------------------------------------------------------
  async create(createCompanyDto: CreateCompanyDto) {
    try {
      const company = await this.prisma.company.create({
        data: createCompanyDto,
      });
      return company;
    } catch (error) {
      throw new Error('Error creating company');
    }
  }

  // FIND ONE  ------------------------------------------------------
  async findOne(id: string) {
    console.log('🔎 Buscando compañía con ID:', id); // Debug
    
    try {
      const company = await this.prisma.company.findUnique({
        where: { id },
      });

      console.log('📋 Resultado de búsqueda de compañía:', company); // Debug

      if (!company) {
        console.log('❌ Compañía no encontrada en BD'); // Debug
        throw new NotFoundException('Company not found');
      }

      return company;
    } catch (error) {
      console.error('💥 Error en CompanyService.findOne:', error); // Debug
      
      if (error instanceof NotFoundException) {
        throw error;
      }
      
      throw new InternalServerErrorException('Error fetching company');
    }
  }

  // FIND ALL  ------------------------------------------------------

  findAll() {
    try {
      return this.prisma.company.findMany();
    } catch (error) {
      throw new InternalServerErrorException('Error fetching companies');
      
    }
  }


  // UPDATE  ------------------------------------------------------
  update(id: string, updateCompanyDto: UpdateCompanyDto) {
    
    try {
      const company = this.prisma.company.update({
        where: { id }, //Verificar si existe
        data: updateCompanyDto,
      });
      return company;
    } catch (error) {
      throw new InternalServerErrorException('Error updating company');
      
    }
  }

  // DELETE  ------------------------------------------------------
  async remove(id: string) {
    try {
      await this.findOne(id); //Verificar si existe
      await this.prisma.company.delete({ where: { id } });
      return { message: 'Company deleted successfully' };
    } catch (error) {
      throw new InternalServerErrorException('Error deleting company');
      
    }
  }


  // companies.service.ts
async findByUserId(userId: string) {
  try {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true }
    });

    if (!user || !user.company) {
      throw new NotFoundException('No se encontró compañía para este usuario');
    }

    return user.company;
  } catch (error) {
    if (error instanceof NotFoundException) {
      throw error;
    }
    throw new InternalServerErrorException('Error al buscar compañía por usuario');
  }
}
}
