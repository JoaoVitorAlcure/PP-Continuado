import { Entity } from "@/core/entities/entity";
import { Optional } from "@/core/entities/types/optional";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";

export interface PostProps {
  userId: UniqueEntityID;
  description?: string | null;
  photoKey: string;
  createdAt: Date;
}

export class Post extends Entity<PostProps> {
  get userId() {
    return this.props.userId;
  }

  get description() {
    return this.props.description;
  }

  get photoKey() {
    return this.props.photoKey;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  static create(props: Optional<PostProps, "createdAt">, id?: UniqueEntityID) {
    return new Post({ ...props, createdAt: props.createdAt ?? new Date() }, id);
  }
}
