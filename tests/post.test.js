import "./firebaseMock.js";
import { jest } from "@jest/globals";
import request from "supertest";

const repo = { find: jest.fn(), list: jest.fn(), create: jest.fn(), update: jest.fn(), remove: jest.fn() };
jest.unstable_mockModule("../dist/api/v1/repositories/postRepository.js", () => ({ postRepository: repo }));
const { default: app } = await import("../dist/app.js");
const url = "/api/v1/posts";
const input = { title: "Hello", content: "World", categoryId: "cat" };
beforeEach(() => jest.resetAllMocks());

test("public results always filter unpublished posts", async () => {
  repo.list.mockResolvedValue({ data: [], nextCursor: null });
  await request(app).get(url).expect(200, { success: true, data: [], nextCursor: null });
  expect(repo.list).toHaveBeenCalledWith({ status: "published", limit: 10 });
});

test("passes the category and cursor to the repository", async () => {
  repo.list.mockResolvedValue({ data: [], nextCursor: "p2" });
  const res = await request(app).get(url + "?limit=2&cursor=p1&categoryId=cat").expect(200);
  expect(res.body.nextCursor).toBe("p2");
  expect(repo.list).toHaveBeenCalledWith({ status: "published", limit: 2, cursor: "p1", categoryId: "cat" });
});

test.each(["limit=0", "limit=101", "limit=1.5", "cursor=a/b", "status=private"])(
  "rejects invalid query %s", async query => {
    await request(app).get(url + "?" + query).expect(400);
    expect(repo.list).not.toHaveBeenCalled();
  }
);

test.each([null, { status: "draft" }])("hides missing and draft posts %j", async post => {
  repo.find.mockResolvedValue(post);
  await request(app).get(url + "/p1").expect(404);
});

test("reads a published post", async () => {
  const data = { ...input, status: "published" };
  repo.find.mockResolvedValue(data);
  await request(app).get(url + "/p1").expect(200, { success: true, data });
});

test.each([{ title: "" }, { categoryId: "a/b" }, { status: "unknown" }, { authorId: "fake" }])(
  "rejects invalid post %j", async fields => {
    await request(app).post(url).set("Authorization", "Bearer admin").send({ ...input, ...fields }).expect(400);
    expect(repo.create).not.toHaveBeenCalled();
  }
);
