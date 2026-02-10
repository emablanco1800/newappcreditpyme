import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CloudinaryService } from '../files/cloudinary.service';
import { PersistentFile } from 'formidable';

@Injectable()
export class CreditApplicationsService {
  constructor(
    private prisma: PrismaService,
    private cloudinaryService: CloudinaryService,
  ) {}

  // CREATE with files
  async createWithFiles(
    fields: any,
    creditReport?: { filepath: string },
    proofOfIncome?: { filepath: string },
    secureAsset?: { filepath: string },
  ) {
    try {
      const urls: any = {};

      if (creditReport) 
        urls.creditReport = await this.cloudinaryService.uploadFile(
          creditReport, 
          'credit-applications'
        );
      if (proofOfIncome) 
        urls.proofOfIncome = await this.cloudinaryService.uploadFile(
          proofOfIncome, 
          'credit-applications'
        );
      if (secureAsset) 
        urls.secureAsset = await this.cloudinaryService.uploadFile(
          secureAsset, 
          'credit-applications'
        );

      const newApplication = await this.prisma.creditApplication.create({
  data: {
    userId: Array.isArray(fields.userId) ? fields.userId[0] : fields.userId,
    purpose: Array.isArray(fields.purpose) ? fields.purpose[0] : fields.purpose,
    amount: Number(Array.isArray(fields.amount) ? fields.amount[0] : fields.amount),
    status: Array.isArray(fields.status) ? fields.status[0] : fields.status,
    ...urls,
  },
});


      return newApplication;
    } catch (error) {
      console.error('Error creating credit application with files:', error);
      throw new InternalServerErrorException('Error creating credit application with files');
    }
  }

  // FIND ALL
  async findAll() {
    try {
      return this.prisma.creditApplication.findMany({
        include: { signature: true, user: true },
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Error fetching credit applications',
      );
    }
  }

  async findOne(id: string) {
    try {
      return await this.prisma.creditApplication.findUnique({
        where: { id },
        include: { signature: true, user: true },
      });
    } catch (error) {}
  }

  // UPDATE
  async update(id: string, data: any) {
    try {
      return await this.prisma.creditApplication.update({
        where: { id },
        data,
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Error updating credit application',
      );
    }
  }

  // DELETE
  async remove(id: string) {
    await this.prisma.signature.deleteMany({ where: { applicationId: id } });
    return this.prisma.creditApplication.delete({ where: { id } });
  }


  
async findByUserId(userId: string) {
  try {
    return await this.prisma.creditApplication.findMany({
      where: { userId },
      include: { signature: true, user: true },
      orderBy: { createdAt: 'desc' }, // Ordenar por más reciente primero
    });
  } catch (error) {
    console.error('Error fetching user applications:', error);
    throw new InternalServerErrorException('Error fetching user applications');
  }
}
}
