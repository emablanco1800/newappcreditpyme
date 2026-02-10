import {
  Controller,
  Get,
  Post,
  Req,
  Patch,
  Param,
  Delete,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreditApplicationsService } from './credit-applications.service';
import { IncomingForm } from 'formidable';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Credit Applications')
@Controller('credit-applications')
export class CreditApplicationsController {
  constructor(private readonly creditApplicationsService: CreditApplicationsService) {}

  // CREATE with files
  @Post()
  @ApiOperation({ summary: 'Create a new credit application with files' })
  @ApiResponse({ status: 201, description: 'Credit application created with files.' })
  async createWithFiles(@Req() req: any) {
    return new Promise((resolve, reject) => {
      const form = new IncomingForm({ multiples: true });
      form.parse(req, async (err, fields, files) => {
        if (err) return reject(err);

        try {
          const getFilePath = (file: any): string | undefined => {
            if (!file) return undefined;
            if (Array.isArray(file)) return file[0]?.filepath;
            return file.filepath;
          };

          const creditReportPath = getFilePath(files.creditReport);
          const proofOfIncomePath = getFilePath(files.proofOfIncome);
          const secureAssetPath = getFilePath(files.secureAsset);

          const newApplication = await this.creditApplicationsService.createWithFiles(
            fields,
            creditReportPath ? { filepath: creditReportPath } : undefined,
            proofOfIncomePath ? { filepath: proofOfIncomePath } : undefined,
            secureAssetPath ? { filepath: secureAssetPath } : undefined,
          );

          resolve(newApplication);
        } catch (error) {
          console.error('❌ Error subiendo archivos a Cloudinary:', error);
          reject(new InternalServerErrorException(error));
        }
      });
    });
  }


  // En tu CreditApplicationsController - AGREGAR ESTE ENDPOINT
@Get('user/:userId')
@ApiOperation({ summary: 'Get credit applications by user ID' })
@ApiResponse({ status: 200, description: 'Returns credit applications for the specified user' })
async findByUserId(@Param('userId') userId: string) {
  return this.creditApplicationsService.findByUserId(userId);
}

  // FIND ALL
  @Get()
  findAll() {
    return this.creditApplicationsService.findAll();
  }

  // FIND ONE
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.creditApplicationsService.findOne(id);
  }

  // UPDATE
  @Patch(':id')
  update(@Param('id') id: string, @Req() req: any) {
    return this.creditApplicationsService.update(id, req.body);
  }

  // DELETE
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.creditApplicationsService.remove(id);
  }
}
