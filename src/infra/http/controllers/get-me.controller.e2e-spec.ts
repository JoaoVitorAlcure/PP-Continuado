import { randomUUID } from "node:crypto";
import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { UserFactory } from "test/factories/make-user";
import { AppModule } from "@/infra/app.module";
import { DataBaseModule } from "@/infra/database/database.module";

describe("GET /me (E2E)", () => {
  let app: INestApplication;
  let users: UserFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DataBaseModule],
      providers: [UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    users = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it("returns only id and username for the JWT subject", async () => {
    const user = await users.makePrismaUser({ username: "current-user" });
    const id = user.id.toString();
    await request(app.getHttpServer())
      .get("/me")
      .set("Authorization", `Bearer ${jwt.sign({ sub: id })}`)
      .expect(200, { id, username: "current-user" });
  });

  it("returns 401 without a token", async () => {
    await request(app.getHttpServer()).get("/me").expect(401);
  });

  it("returns 401 for an invalid token", async () => {
    await request(app.getHttpServer())
      .get("/me")
      .set("Authorization", "Bearer invalid")
      .expect(401);
  });

  it("returns 404 when the JWT subject has no user", async () => {
    await request(app.getHttpServer())
      .get("/me")
      .set("Authorization", `Bearer ${jwt.sign({ sub: randomUUID() })}`)
      .expect(404);
  });
});
