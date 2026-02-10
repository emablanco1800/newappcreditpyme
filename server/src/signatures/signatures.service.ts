// src/signatures/signatures.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CloudinaryService } from 'src/files/cloudinary.service';
import { CreateSignatureDto } from './dto/create-signature.dto';
import { UpdateSignatureDto } from './dto/update-signature.dto';

@Injectable()
export class SignaturesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async create(createSignatureDto: CreateSignatureDto) {
    const { userId, applicationId, signatureData } = createSignatureDto;

    console.log('📝 Creando firma para aplicación:', { userId, applicationId });

    // Validar que el usuario exista
    const user = await this.prisma.user.findUnique({ 
      where: { id: userId } 
    });
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    // Validar que la aplicación exista
    const application = await this.prisma.creditApplication.findUnique({
      where: { id: applicationId },
    });
    if (!application) {
      throw new Error('Solicitud de crédito no encontrada');
    }

    // Validar que no exista otra firma para esta aplicación
    const existing = await this.prisma.signature.findUnique({
      where: { applicationId },
    });
    if (existing) {
      throw new Error('Esta aplicación ya tiene una firma');
    }

    // Subir la firma a Cloudinary
    let uploadedUrl: string;
    try {
      uploadedUrl = await this.cloudinaryService.uploadBase64(
        signatureData,
        'signatures',
      );
      console.log('✅ Firma subida a Cloudinary:', uploadedUrl);
    } catch (error) {
      console.error('❌ Error subiendo a Cloudinary:', error);
      throw new Error('Error al procesar la imagen de la firma');
    }

    // Guardar la firma en la base de datos
    try {
      const signature = await this.prisma.signature.create({
        data: {
          signatureData: uploadedUrl,
          user: { connect: { id: userId } },
          application: { connect: { id: applicationId } },
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          application: {
            select: {
              id: true,
              amount: true,
              purpose: true,
              status: true
            }
          }
        }
      });

      console.log('✅ Firma guardada en BD:', signature.id);

      // Devolver un objeto amigable para frontend
      return {
        id: signature.id,
        userId: signature.userId,
        applicationId: signature.applicationId,
        signatureUrl: signature.signatureData,
        signedAt: signature.signedAt,
        user: signature.user,
        application: signature.application
      };
    } catch (error) {
      console.error('❌ Error guardando en BD:', error);
      throw new Error('Error al guardar la firma en la base de datos');
    }
  }

  async findAll() {
    const signatures = await this.prisma.signature.findMany({
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        application: {
          select: {
            amount: true,
            purpose: true,
            status: true
          }
        }
      }
    });
    
    return signatures.map((s) => ({
      id: s.id,
      userId: s.userId,
      applicationId: s.applicationId,
      signatureUrl: s.signatureData,
      signedAt: s.signedAt,
      user: s.user,
      application: s.application
    }));
  }

  async findOne(id: string) {
    const signature = await this.prisma.signature.findUnique({ 
      where: { id },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        application: {
          select: {
            amount: true,
            purpose: true,
            status: true
          }
        }
      }
    });
    
    if (!signature) throw new Error('Firma no encontrada');
    
    return {
      id: signature.id,
      userId: signature.userId,
      applicationId: signature.applicationId,
      signatureUrl: signature.signatureData,
      signedAt: signature.signedAt,
      user: signature.user,
      application: signature.application
    };
  }

  async update(id: string, updateSignatureDto: UpdateSignatureDto) {
    const signature = await this.prisma.signature.findUnique({ where: { id } });
    if (!signature) throw new Error('Firma no encontrada');

    let newUrl = signature.signatureData;
    if (updateSignatureDto.signatureData) {
      newUrl = await this.cloudinaryService.uploadBase64(
        updateSignatureDto.signatureData,
        'signatures',
      );
    }

    const updated = await this.prisma.signature.update({
      where: { id },
      data: {
        ...updateSignatureDto,
        signatureData: newUrl,
      },
    });

    return {
      id: updated.id,
      userId: updated.userId,
      applicationId: updated.applicationId,
      signatureUrl: updated.signatureData,
      signedAt: updated.signedAt,
    };
  }

  async remove(id: string) {
    const signature = await this.prisma.signature.findUnique({ where: { id } });
    if (!signature) throw new Error('Firma no encontrada');

    await this.prisma.signature.delete({ where: { id } });
    return { message: 'Firma eliminada correctamente' };
  }

  // Método para obtener firma por aplicación
  async findByApplicationId(applicationId: string) {
    const signature = await this.prisma.signature.findUnique({
      where: { applicationId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (!signature) {
      throw new Error('Firma no encontrada para esta aplicación');
    }

    return {
      id: signature.id,
      userId: signature.userId,
      applicationId: signature.applicationId,
      signatureUrl: signature.signatureData,
      signedAt: signature.signedAt,
      user: signature.user
    };
  }

  // Método para obtener firmas por usuario
  async findByUserId(userId: string) {
    const signatures = await this.prisma.signature.findMany({
      where: { userId },
      include: {
        application: {
          select: {
            id: true,
            status: true,
            amount: true,
            purpose: true,
            createdAt: true
          }
        }
      }
    });

    return signatures.map(signature => ({
      id: signature.id,
      userId: signature.userId,
      applicationId: signature.applicationId,
      signatureUrl: signature.signatureData,
      signedAt: signature.signedAt,
      application: signature.application
    }));
  }
}