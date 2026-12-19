import { Post } from "@/domain/enterprise/entities/post";

export abstract class PostsRepository {
  abstract findMany(userId?: string): Promise<Post[]>;
  abstract findById(id: string): Promise<Post | null>;
  abstract create(post: Post): Promise<void>;
  abstract updateDescription(id: string, userId: string, description: string): Promise<boolean>;
  abstract delete(id: string, userId: string): Promise<boolean>;
}
