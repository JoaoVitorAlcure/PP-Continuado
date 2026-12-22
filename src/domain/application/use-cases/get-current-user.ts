import { Injectable } from "@nestjs/common";
import { Either, left, right } from "@/core/either";
import { User } from "@/domain/enterprise/entities/user";
import { UsersRepository } from "../repositories/users-repository";
import { ResourceNotFoundError } from "./errors/resource-not-found-error";

@Injectable()
export class GetCurrentUserUseCase {
  constructor(private users: UsersRepository) {}

  async execute({
    userId,
  }: {
    userId: string;
  }): Promise<Either<ResourceNotFoundError, { user: User }>> {
    const user = await this.users.findById(userId);
    if (!user) return left(new ResourceNotFoundError());

    return right({ user });
  }
}
