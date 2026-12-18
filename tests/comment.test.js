import "./firebaseMock.js";
import { jest } from "@jest/globals";
import request from "supertest";

const tx = { get: jest.fn(), getAll: jest.fn(), delete: jest.fn(), create: jest.fn(), update: jest.fn() };
const collection = name => ({
  doc: id => ({ id: id ?? "generated", name }),
  where: (field, op, value) => ({ name, field, op, value }),
});
jest.unstable_mockModule("../dist/config/firebaseConfig.js", () => ({
  db: { collection, runTransaction: callback => callback(tx) },
}));
const { default: app } = await import("../dist/app.js");
const { postRepository } = await import("../dist/api/v1/repositories/postRepository.js");
const { commentRepository } = await import("../dist/api/v1/repositories/commentRepository.js");
const url = "/api/v1/comments";
const doc = (id, data) => ({ id, exists: true, data: () => data, get: key => data[key] });
const comment = doc("c", { postId: "p", authorId: "user", content: "Hello" });
const published = doc("p", { status: "published" });
const draft = doc("d", { status: "draft" });
beforeEach(() => jest.resetAllMocks());

test("filters comments by post and excludes drafts", async () => {
  tx.get.mockResolvedValue({ docs: [comment, doc("hidden", { postId: "d" })] });
  tx.getAll.mockResolvedValue([published, draft]);
  const res = await request(app).get(url + "?postId=p").expect(200);
  expect(tx.get).toHaveBeenCalledWith({ name: "comments", field: "postId", op: "==", value: "p" });
  expect(res.body.data.map(item => item.id)).toEqual(["c"]);
});

test("hides individual comments on unpublished posts", async () => {
  tx.get.mockResolvedValueOnce(comment).mockResolvedValueOnce(draft);
  await request(app).get(url + "/c").expect(404);
});

test("missing comment returns 404", async () => {
  tx.get.mockResolvedValue({ exists: false });
  await request(app).get(url + "/missing").expect(404);
});

test.each([{ exists: false }, draft])("blocks comments on inaccessible posts %#", async parent => {
  tx.get.mockResolvedValue(parent);
  await expect(commentRepository.create(comment.data(), "user")).rejects.toMatchObject({ status: 404 });
  expect(tx.create).not.toHaveBeenCalled();
});

test("post deletion also removes matching comments", async () => {
  tx.get.mockResolvedValueOnce(published).mockResolvedValueOnce({ docs: [{ ref: "c" }] });
  await postRepository.remove("p");
  expect(tx.get).toHaveBeenLastCalledWith({ name: "comments", field: "postId", op: "==", value: "p" });
  expect(tx.delete.mock.calls).toEqual([["c"], [{ id: "p", name: "posts" }]]);
});

test.each([{}, { content: " " }, { postId: "a/b", content: "test" }])(
  "rejects malformed comment %j", async body => {
    await request(app).post(url).set("Authorization", "Bearer admin").send(body).expect(400);
    expect(tx.create).not.toHaveBeenCalled();
  }
);

test("signed-in user can comment on a published post", async () => {
  tx.get.mockResolvedValue(published);
  const res = await request(app).post(url).set("Authorization", "Bearer user")
    .send({ postId: "p", content: "Hello" }).expect(201);
  expect(res.body.data.authorId).toBe("user");
});

test.each(["put", "delete"])("cannot %s another user's comment", async method => {
  tx.get.mockResolvedValueOnce(comment).mockResolvedValueOnce(published);
  await request(app)[method](url + "/c").set("Authorization", "Bearer other")
    .send({ content: "changed" }).expect(403);
  expect(tx.update).not.toHaveBeenCalled();
  expect(tx.delete).not.toHaveBeenCalled();
});

test.each(["admin", "user"])("%s can edit and delete the comment", async actor => {
  tx.get.mockImplementation(async ref => ref.name === "posts" ? published : comment);
  const header = "Bearer " + actor;
  const res = await request(app).put(url + "/c").set("Authorization", header)
    .send({ content: "updated" }).expect(200);
  expect(res.body.data.content).toBe("updated");
  await request(app).delete(url + "/c").set("Authorization", header).expect(204);
  expect(tx.delete).toHaveBeenCalledWith({ name: "comments", id: "c" });
});
