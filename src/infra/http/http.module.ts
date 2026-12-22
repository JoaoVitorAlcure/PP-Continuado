import { Module } from "@nestjs/common";
import { GetCurrentUserUseCase } from "@/domain/application/use-cases/get-current-user";
import { GetMeController } from "./controllers/get-me.controller";
import { GetPublicProfileUseCase } from "@/domain/application/use-cases/get-public-profile";
import { TogglePostLikeUseCase } from "@/domain/application/use-cases/toggle-post-like";
import { GetPublicProfileController } from "./controllers/get-public-profile.controller";
import { TogglePostLikeController } from "./controllers/toggle-post-like.controller";
import { ListMyPostsUseCase } from "@/domain/application/use-cases/list-my-posts";
import { ListPostsUseCase } from "@/domain/application/use-cases/list-posts";
import { ListMyPostsController } from "./controllers/list-my-posts.controller";
import { ListPostsController } from "./controllers/list-posts.controller";
import { CreatePostController } from "./controllers/create-post.controller";
import { PostByIdController } from "./controllers/post-by-id.controller";
import { EditPostUseCase } from "@/domain/application/use-cases/edit-post";
import { DeletePostUseCase } from "@/domain/application/use-cases/delete-post";
import { CreatePostUseCase } from "@/domain/application/use-cases/create-post";
import { StorageModule } from "../storage/storage.module";
import { CreateAccountController } from "./controllers/create-account.controller";
import { DataBaseModule } from "../database/database.module";
import { RegisterUserUseCase } from "@/domain/application/use-cases/register-user";
import { CryptographyModule } from "../cryptography/cryptography.module";
import { AuthenticateController } from "./controllers/authenticate.controller";
import { AuthenticateUserUseCase } from "@/domain/application/use-cases/authenticate-user";
import { EditProfileImageController } from "./controllers/edit-profile-image.controller";
import { UpdateProfileImageUseCase } from "@/domain/application/use-cases/update-profile-image";
import { EditUserNameController } from "./controllers/edit-user-name.controller";
import { UpdateUserNameUseCase } from "@/domain/application/use-cases/update-user-name";

@Module({
  imports: [DataBaseModule, CryptographyModule, StorageModule],
  controllers: [
    GetMeController,
    GetPublicProfileController,
    TogglePostLikeController,
    ListPostsController,
    ListMyPostsController,
    CreatePostController,
    PostByIdController,
    CreateAccountController,
    AuthenticateController,
    EditProfileImageController,
    EditUserNameController,
  ],
  providers: [
    GetCurrentUserUseCase,
    GetPublicProfileUseCase,
    TogglePostLikeUseCase,
    ListPostsUseCase,
    ListMyPostsUseCase,
    CreatePostUseCase,
    EditPostUseCase,
    DeletePostUseCase,
    RegisterUserUseCase,
    AuthenticateUserUseCase,
    UpdateProfileImageUseCase,
    UpdateUserNameUseCase,
  ],
})
export class HTTPModule {}
