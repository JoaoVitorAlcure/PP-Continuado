import { BadRequestException, PipeTransform } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ImageFile } from '@/domain/application/storage/image-storage'
import {
  isValidImage,
  maxImageSizeInBytes,
} from '@/infra/storage/image-validation'

export const PhotoInterceptor = FileInterceptor('foto', {
  limits: { fileSize: maxImageSizeInBytes + 1, files: 1, fields: 1 },
})

interface UploadedPhoto {
  buffer: Buffer
  mimetype: string
}

function detectContentType(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')))
    return 'image/png'
  if (bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')))
    return 'image/jpeg'
  if (
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.toString('ascii', 8, 12) === 'WEBP'
  )
    return 'image/webp'
}

export class PhotoPipe implements PipeTransform {
  transform(file?: UploadedPhoto): ImageFile {
    if (
      !file ||
      !isValidImage(file.mimetype, file.buffer.length) ||
      detectContentType(file.buffer) !== file.mimetype
    ) {
      throw new BadRequestException(
        'foto must be a PNG, JPEG or WebP image up to 5 MB',
      )
    }
    return { bytes: file.buffer, contentType: file.mimetype }
  }
}
