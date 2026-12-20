import { Controller, Get } from '@nestjs/common'
import { ListPostsUseCase } from '@/domain/application/use-cases/list-posts'

import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { postListSchema } from '../swagger/post-schemas'

@ApiTags('Posts')
@ApiBearerAuth()
@Controller('posts')
export class ListPostsController {
  constructor(private listPosts: ListPostsUseCase) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas as publicações, das mais recentes às mais antigas' })
  @ApiResponse({ status: 200, description: 'Publicações com URLs públicas.', schema: postListSchema })
  @ApiResponse({ status: 401, description: 'Token ausente ou inválido.' })
  handle() {
    return this.listPosts.execute()
  }
}
