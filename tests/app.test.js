import express from "express";
import Joi from "joi";
import request from "supertest";
import app from "../dist/app.js";
import { errorHandler } from "../dist/api/v1/middleware/errorHandler.js";
import { validateBody } from "../dist/api/v1/middleware/validation.js";

test("health check", async () => {
  await request(app).get("/api/v1/health").expect(200, { status: "ok" });
});

test("unknown routes return JSON", async () => {
  const res = await request(app).get("/missing").expect(404);
  expect(res.body.error.code).toBe("NOT_FOUND");
});

test("malformed JSON returns 400", async () => {
  const res = await request(app).post("/").type("json").send("{").expect(400);
  expect(res.body.error.code).toBe("INVALID_JSON");
});

const fixture = express();
fixture.use(express.json());
const schema = Joi.object({ title: Joi.string().trim().required() });
fixture.post("/", validateBody(schema), (req, res) => res.json(req.body));
fixture.get("/", () => { throw new Error("private details"); });
fixture.use(errorHandler);

test("validation normalizes fields", async () => {
  await request(fixture).post("/").send({ title: " test " }).expect(200, { title: "test" });
});

test.each([{}, { title: " " }, { title: "test", admin: true }])(
  "rejects invalid input %j", async body => {
    const res = await request(fixture).post("/").send(body).expect(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  }
);

test("internal errors hide sensitive details", async () => {
  const res = await request(fixture).get("/").expect(500);
  expect(res.text).not.toContain("private details");
});
