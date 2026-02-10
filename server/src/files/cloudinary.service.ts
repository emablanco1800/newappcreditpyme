import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadFile(file: { filepath: string }, folder: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      if (!file || !file.filepath) return reject('No se encontró el path del archivo');

      cloudinary.uploader.upload(
        file.filepath,
        { folder },
        (err, result) => {
          if (err) return reject(err);
          resolve(result.secure_url);
          fs.unlinkSync(file.filepath); // borrar temporal
        },
      );
    });
  }


   async uploadBase64(base64Image: string, folder: string): Promise<string> {
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload(
        base64Image,
        { folder },
        (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        },
      );
    });
  }
}
