import "./firebaseMock.js";
import { jest } from "@jest/globals";
import request from "supertest";

const repo = {
  create: jest.fn(),
  list: jest.fn(),
  find: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};
jest.unstable_mockModule("../dist/api/v1/repositories/categoryRepository.js", () => ({
  categoryRepository: repo,
}));
const { default: app } = await import("../dist/app.js");
const url = "/api/v1/categories";
const input = { name: "News", description: "" };
const category = { ...input, id: "abc" };

beforeEach(() => jest.resetAllMocks());

test("creates a category with normalized fields", async () => {
  repo.create.mockResolvedValue(category);
  await request(app).post(url).set("Authorization", "Bearer admin").send({ name: " News " }).expect(201, { success: true, data: category });
  expect(repo.create).toHaveBeenCalledWith(input);
});

test.each([{}, { name: " " }, { ...input, id: "custom" }, { name: "a".repeat(101) }])(
  "rejects invalid category %j", async body => {
    await request(app).post(url).set("Authorization", "Bearer admin").send(body).expect(400);
    expect(repo.create).not.toHaveBeenCalled();
  }
);

test("lists categories", async () => {
  repo.list.mockResolvedValue([category]);
  await request(app).get(url).expect(200, { success: true, data: [category] });
});

test("retrieves a category by ID", async () => {
  repo.find.mockResolvedValue(category);
  await request(app).get(url + "/abc").expect(200, { success: true, data: category });
  expect(repo.find).toHaveBeenCalledWith("abc");
});

test("rejects encoded path separators", async () => {
  await request(app).get(url + "/a%2Fb").expect(400);
  expect(repo.find).not.toHaveBeenCalled();
});

test("updates a category", async () => {
  repo.update.mockResolvedValue(category);
  await request(app).put(url + "/abc").set("Authorization", "Bearer admin").send(input).expect(200, { success: true, data: category });
  expect(repo.update).toHaveBeenCalledWith("abc", input);
});

test.each([["get", "find"], ["put", "update"], ["delete", "remove"]])(
  "%s returns 404 for missing categories", async (method, operation) => {
    repo[operation].mockResolvedValue(null);
    const req = request(app)[method](url + "/missing").set("Authorization", "Bearer admin");
    if (method === "put") req.send(input);
    const res = await req.expect(404);
    expect(res.body.error.code).toBe("CATEGORY_NOT_FOUND");
  }
);

test("deletes an unused category", async () => {
  repo.remove.mockResolvedValue("deleted");
  await request(app).delete(url + "/abc").set("Authorization", "Bearer admin").expect(204, "");
});

test("reports a conflict when posts reference a category", async () => {
  repo.remove.mockResolvedValue("in-use");
  const res = await request(app).delete(url + "/abc").set("Authorization", "Bearer admin").expect(409);
  expect(res.body.error.code).toBe("CATEGORY_IN_USE");
});
