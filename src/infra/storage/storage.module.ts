import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ImageStorage } from "@/domain/application/storage/image-storage";
import { R2Storage } from "./r2-storage";

@Module({
  imports: [ConfigModule],
  providers: [{ provide: ImageStorage, useClass: R2Storage }],
  exports: [ImageStorage],
})
export class StorageModule {}
