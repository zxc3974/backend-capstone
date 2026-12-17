import request from "supertest";
import app from "../dist/app.js";

test("serves Swagger UI and all CMS operations", async () => {
  await request(app).get("/docs/").expect(200, /swagger-ui/);
  const { body } = await request(app).get("/openapi.json").expect(200);
  expect(body.paths["/health"].get).toBeDefined();
  for (const name of ["categories", "posts", "comments"]) {
    const list = body.paths["/" + name];
    const detail = body.paths["/" + name + "/{id}"];
    expect(list.get).toBeDefined();
    expect(detail.get).toBeDefined();
    for (const operation of [list.post, detail.put, detail.delete]) {
      expect(operation.security).toEqual([{ bearerAuth: [] }]);
    }
  }
});
