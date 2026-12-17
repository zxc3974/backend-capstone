import { jest } from "@jest/globals";

const tx = { get: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() };
const query = {
  doc: id => ({ id: id ?? "new" }),
  where: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  startAfter: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  get: jest.fn(),
};
jest.unstable_mockModule("../dist/config/firebaseConfig.js", () => ({
  db: { collection: () => query, runTransaction: callback => callback(tx) },
}));
const { postRepository } = await import("../dist/api/v1/repositories/postRepository.js");
const { categoryRepository } = await import("../dist/api/v1/repositories/categoryRepository.js");
const input = { title: "Title", content: "Body", categoryId: "cat", status: "draft" };
const missing = { exists: false };
const existing = { exists: true, data: () => ({ authorId: "original" }) };
beforeEach(() => jest.clearAllMocks());

test("an extra result supplies a continuation cursor without skipping it", async () => {
  const docs = ["b", "c"].map(id => ({ id, data: () => input }));
  query.get.mockResolvedValueOnce({ docs }).mockResolvedValueOnce({ docs: docs.slice(1) });
  const page = await postRepository.list({ limit: 1, cursor: "a", status: "draft", categoryId: "cat" });
  expect(query.startAfter).toHaveBeenCalledWith("a");
  expect(query.limit).toHaveBeenCalledWith(2);
  expect(page).toEqual({ data: [{ ...input, id: "b" }], nextCursor: "b" });
  const last = await postRepository.list({ limit: 1, cursor: page.nextCursor });
  expect(last).toEqual({ data: [{ ...input, id: "c" }], nextCursor: null });
});

test("missing categories block both creates and replacements", async () => {
  tx.get.mockResolvedValueOnce(missing).mockResolvedValueOnce(existing).mockResolvedValueOnce(missing);
  await expect(postRepository.create(input, "admin")).rejects.toMatchObject({ code: "CATEGORY_NOT_FOUND" });
  await expect(postRepository.update("p", input)).rejects.toMatchObject({ code: "CATEGORY_NOT_FOUND" });
  expect(tx.create).not.toHaveBeenCalled();
  expect(tx.update).not.toHaveBeenCalled();
});

test("post updates retain the original author", async () => {
  tx.get.mockResolvedValue(existing);
  const post = await postRepository.create(input, "original");
  expect(post.createdAt).toEqual(post.updatedAt);
  const updated = await postRepository.update(post.id, { ...input, status: "published" });
  expect(updated).toMatchObject({ authorId: "original", status: "published" });
  expect(tx.update.mock.calls[0][1]).not.toHaveProperty("authorId");
});

test("missing posts cannot be updated or deleted", async () => {
  tx.get.mockResolvedValue(missing);
  await expect(postRepository.update("p", input)).rejects.toMatchObject({ status: 404 });
  await expect(postRepository.remove("p")).rejects.toMatchObject({ status: 404 });
});

test("category deletion checks for references before writing", async () => {
  tx.get.mockResolvedValueOnce(missing)
    .mockResolvedValueOnce(existing).mockResolvedValueOnce({ empty: false })
    .mockResolvedValueOnce(existing).mockResolvedValueOnce({ empty: true });
  expect(await categoryRepository.remove("cat")).toBeNull();
  expect(await categoryRepository.remove("cat")).toBe("in-use");
  expect(tx.delete).not.toHaveBeenCalled();
  expect(await categoryRepository.remove("cat")).toBe("deleted");
  expect(tx.delete).toHaveBeenCalledTimes(1);
});
