import { Controller, Post, Req } from '@nestjs/common';
import { CloudinaryService } from './cloudinary.service';
import { IncomingForm, PersistentFile } from 'formidable';
import { Body } from '@nestjs/common/decorators';


@Controller('files')
export class FilesController {
  constructor(private cloudinaryService: CloudinaryService) {}

  @Post('upload')
  async uploadFile(@Req() req: any) {
    return new Promise(async (resolve, reject) => {
      const form = new IncomingForm({ multiples: true });
      form.parse(req, async (err, fields, files) => {
        if (err) return reject(err);

        const fileArray: PersistentFile[] = Array.isArray(files.file)
          ? (files.file as PersistentFile[])
          : [files.file as PersistentFile];

        if (!fileArray || fileArray.length === 0) return reject('No se recibió archivo');

        const allowedMimeTypes = ['application/pdf', 'image/jpeg', 'image/png'];
        const urls: string[] = [];

        try {
          for (const file of fileArray) {
            if (!file.filepath) continue;
            if (!allowedMimeTypes.includes(file.mimetype)) continue;

            const url = await this.cloudinaryService.uploadFile({ filepath: file.filepath }, 'credit-applications');
            urls.push(url);
          }

          if (urls.length === 0) return reject('No se subieron archivos válidos');
          resolve({ urls });
        } catch (error) {
          console.error('❌ Error subiendo archivos a Cloudinary:', error);
          reject(error);
        }
      });
    });
  }


    @Post('upload-signature')
  async uploadSignature(@Body() body: { base64Image: string }) {
    const { base64Image } = body;
    if (!base64Image) {
      throw new Error('No se recibió la imagen Base64');
    }

    try {
  
      const result = await this.cloudinaryService.uploadBase64(base64Image, 'signatures');
      return { url: result };
    } catch (error) {
      console.error('Error al subir firma a Cloudinary:', error);
      throw new Error('No se pudo subir la firma');
    }
  }
}

