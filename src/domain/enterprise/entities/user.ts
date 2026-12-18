import { Entity } from "@/core/entities/entity";
import { Optional } from "@/core/entities/types/optional";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";

export interface UserProps {
  username: string;
  /** @deprecated Use username. */
  name?: string;
  email: string;
  password: string;
  profileImage?: string | null;
  createdAt: Date;
}

export class User extends Entity<UserProps> {
  get username() {
    return this.props.username;
  }

  set username(username: string) {
    this.props.username = username;
  }

  get name() {
    return this.username;
  }

  set name(name: string) {
    this.username = name;
  }

  get email() {
    return this.props.email;
  }

  get profileImage() {
    return this.props.profileImage;
  }

  set profileImage(profileImage: string | undefined | null) {
    this.props.profileImage = profileImage;
  }

  get password() {
    return this.props.password;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  static create(
    props:
      | Optional<UserProps, "createdAt">
      | (Optional<UserProps, "createdAt" | "username"> & { name: string }),
    id?: UniqueEntityID,
  ) {
    const username = props.username ?? props.name;
    if (username === undefined) {
      throw new TypeError("Username is required");
    }

    return new User(
      {
        username,
        email: props.email,
        password: props.password,
        profileImage: props.profileImage,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );
  }
}
