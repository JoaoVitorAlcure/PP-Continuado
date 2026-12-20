import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { z } from 'zod'
import { CreatePostUseCase } from '@/domain/application/use-cases/create-post'
import type { ImageFile } from '@/domain/application/storage/image-storage'
import { CurrentUser } from '@/infra/auth/current-user-decorator'
import type { TokenSchema } from '@/infra/auth/jwt.strategy'
import { PhotoInterceptor, PhotoPipe } from '../pipes/profile-or-post-image'
import { ZodValidationPipe } from '../pipes/zod-validation-pipe'

const bodySchema = z.object({ descricao: z.string().optional() })

import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'

@ApiTags('Posts')
@ApiBearerAuth()
@Controller('/post')
export class CreatePostController {
  constructor(private createPost: CreatePostUseCase) {}

  @Post()
  @ApiOperation({ summary: 'Publicar uma foto com descrição opcional' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: {
    type: 'object', required: ['foto'],
    properties: { foto: { type: 'string', format: 'binary' }, descricao: { type: 'string' } },
  } })
  @ApiResponse({ status: 201, description: 'Publicação criada.', schema: {
    type: 'object', required: ['id'], properties: { id: { type: 'string', format: 'uuid' } },
  } })
  @ApiResponse({ status: 400, description: 'Foto ausente ou dados inválidos.' })
  @ApiResponse({ status: 401, description: 'Token ausente ou inválido.' })
  @UseInterceptors(PhotoInterceptor)
  async handle(
    @UploadedFile(PhotoPipe) image: ImageFile,
    @Body(new ZodValidationPipe(bodySchema)) body: z.infer<typeof bodySchema>,
    @CurrentUser() user: TokenSchema,
  ) {
    const post = await this.createPost.execute({
      image,
      userId: user.sub,
      description: body.descricao,
    })
    return { id: post.id.toString() }
  }
}
