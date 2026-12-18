import { Post } from "@/domain/enterprise/entities/post";

export abstract class PostsRepository {
  abstract findById(id: string): Promise<Post | null>;
  abstract create(post: Post): Promise<void>;
}
