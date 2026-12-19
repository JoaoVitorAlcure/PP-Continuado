import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  CreateImageUploadUrlRequest,
  ImageStorage,
  ImageFile,
  ImageUpload,
} from "@/domain/application/storage/image-storage";
import { r2EnvSchema } from "@/infra/env";

@Injectable()
export class R2Storage extends ImageStorage {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;

  constructor(env: ConfigService) {
    super();
    const config = r2EnvSchema.parse({
      R2_ACCOUNT_ID: env.get("R2_ACCOUNT_ID"),
      R2_ACCESS_KEY_ID: env.get("R2_ACCESS_KEY_ID"),
      R2_SECRET_ACCESS_KEY: env.get("R2_SECRET_ACCESS_KEY"),
      R2_BUCKET_NAME: env.get("R2_BUCKET_NAME") ?? env.get("R2_BUCKET"),
      R2_PUBLIC_URL: env.get("R2_PUBLIC_URL"),
    });
    this.bucket = config.R2_BUCKET_NAME;
    this.publicUrl = config.R2_PUBLIC_URL.replace(/\/+$/, "");
    this.client = new S3Client({
      region: "auto",
      endpoint: `https://${config.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      requestChecksumCalculation: "WHEN_REQUIRED",
      credentials: {
        accessKeyId: config.R2_ACCESS_KEY_ID,
        secretAccessKey: config.R2_SECRET_ACCESS_KEY,
      },
    });
  }

  async upload(ownerId: string, image: ImageFile): Promise<string> {
    const key = `${ownerId}/${randomUUID()}`;
    await this.client.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: image.bytes,
      ContentType: image.contentType,
    }));
    return key;
  }

  async createUploadUrl({
    ownerId,
    contentType,
  }: CreateImageUploadUrlRequest): Promise<ImageUpload> {
    const key = `${ownerId}/${randomUUID()}`;
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    });
    const uploadUrl = await getSignedUrl(this.client, command, {
      expiresIn: 900,
      signableHeaders: new Set(["content-type"]),
    });
    return { key, uploadUrl };
  }

  async exists(key: string): Promise<boolean> {
    try {
      await this.client.send(
        new HeadObjectCommand({ Bucket: this.bucket, Key: key }),
      );
      return true;
    } catch (error) {
      if (
        error instanceof S3ServiceException &&
        error.$metadata.httpStatusCode === 404
      ) {
        return false;
      }
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }

  getPublicUrl(key: string): string {
    return `${this.publicUrl}/${key.split("/").map(encodeURIComponent).join("/")}`;
  }
}
