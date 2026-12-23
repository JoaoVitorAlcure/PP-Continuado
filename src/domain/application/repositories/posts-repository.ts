import { Post } from "@/domain/enterprise/entities/post";

export interface PostWithAuthor {
  post: Post;
  author: { username: string; profileImage: string | null };
}

export abstract class PostsRepository {
  abstract toggleLike(postId: string, userId: string): Promise<{
    liked: boolean;
    likesCount: number;
  } | null>;
  abstract findMany(userId?: string): Promise<Post[]>;
  abstract findManyWithAuthor(): Promise<PostWithAuthor[]>;
  abstract findById(id: string): Promise<Post | null>;
  abstract create(post: Post): Promise<void>;
  abstract updateDescription(id: string, userId: string, description: string): Promise<boolean>;
  abstract delete(id: string, userId: string): Promise<boolean>;
}
