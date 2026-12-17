const id = { type: "string", pattern: "^[a-zA-Z0-9_-]{1,128}$" };
const text = (maxLength: number) => ({ type: "string", minLength: 1, maxLength });
const status = { type: "string", enum: ["draft", "published"] };
const query = (name: string, schema: object) => ({ name, in: "query", schema });
const pagination = [
  query("limit", { type: "integer", minimum: 1, maximum: 100, default: 10 }),
  query("cursor", id), query("categoryId", id), query("status", status),
];

const paths: Record<string, object> = {
  "/health": { get: { summary: "Check API status", responses: { 200: { description: "OK" } } } },
};

function resource(name: string, fields: object, required: string[], filters: object[] = []) {
  const comments = name === "comments";
  const read = name === "categories" ? "Public" : "Public for published posts. Admins can also read drafts.";
  const write = comments ? "Comment author or admin" : "Admin only";
  const body = (properties: object, keys: string[]) => ({
    required: true,
    content: { "application/json": {
      schema: { type: "object", properties, required: keys, additionalProperties: false },
    } },
  });
  function operation(summary: string, description: string, code: number, secured: boolean) {
    return {
      tags: [name], summary, description,
      security: secured ? [{ bearerAuth: [] }] : [{}, { bearerAuth: [] }],
      responses: {
        [code]: { description: code === 204 ? "Deleted, no body" : "Success with data" },
        400: { description: "Validation failed" },
        401: { description: "Invalid or missing credentials" },
        403: { description: "Insufficient privileges" },
        404: { description: "Resource unavailable" },
      },
    };
  }

  paths["/" + name] = {
    get: { ...operation("List " + name, read, 200, false), parameters: filters },
    post: {
      ...operation("Create", comments ? "Signed-in user, published post only" : write, 201, true),
      requestBody: body(fields, required),
    },
  };
  const deletion = operation("Delete", write, 204, true);
  if (name === "categories") Object.assign(deletion.responses, { 409: { description: "Category in use" } });
  paths["/" + name + "/{id}"] = {
    parameters: [{ name: "id", in: "path", required: true, schema: id }],
    get: operation("Get by ID", read, 200, false),
    put: {
      ...operation("Replace editable fields", write, 200, true),
      requestBody: comments ? body({ content: text(3000) }, ["content"]) : body(fields, required),
    },
    delete: deletion,
  };
}

resource("categories", { name: text(100), description: { type: "string", maxLength: 500 } }, ["name"]);
resource("posts", {
  title: text(200), content: text(50000), categoryId: id, status: { ...status, default: "draft" },
}, ["title", "content", "categoryId"], pagination);
resource("comments", { postId: id, content: text(3000) }, ["postId", "content"], [query("postId", id)]);

export const openapi = {
  openapi: "3.0.3",
  info: { title: "Backend Capstone CMS", version: "1.0.0" },
  servers: [{ url: "/api/v1" }],
  components: { securitySchemes: {
    bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "Firebase ID token" },
  } },
  paths,
};
