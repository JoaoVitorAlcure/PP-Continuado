import { makeUser } from "test/factories/make-user";
import { InMemoryUsersRepository } from "test/repositories/in-memory-users-repository";
import { ResourceNotFoundError } from "./errors/resource-not-found-error";
import { GetCurrentUserUseCase } from "./get-current-user";

describe("Get current user", () => {
  let users: InMemoryUsersRepository;
  let sut: GetCurrentUserUseCase;

  beforeEach(() => {
    users = new InMemoryUsersRepository();
    sut = new GetCurrentUserUseCase(users);
  });

  it("returns the user matching the supplied id", async () => {
    const user = makeUser({});
    await users.create(makeUser({}));
    await users.create(user);

    const result = await sut.execute({ userId: user.id.toString() });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({ user });
  });

  it("returns ResourceNotFoundError for an unknown id", async () => {
    const result = await sut.execute({ userId: "missing" });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
