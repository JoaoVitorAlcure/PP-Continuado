import { Controller, Get } from '@nestjs/common'
import { ListPostsUseCase } from '@/domain/application/use-cases/list-posts'

@Controller('posts')
export class ListPostsController {
  constructor(private listPosts: ListPostsUseCase) {}

  @Get()
  handle() {
    return this.listPosts.execute()
  }
}
