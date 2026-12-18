import swaggerUi from "swagger-ui-express";
import { openapi } from "./openapi.js";
import { authenticate } from "./api/v1/middleware/authentication.js";
import commentRoutes from "./api/v1/routes/commentRoutes.js";
import postRoutes from "./api/v1/routes/postRoutes.js";
import categoryRoutes from "./api/v1/routes/categoryRoutes.js";
import { errorHandler, notFound } from "./api/v1/middleware/errorHandler.js";
import express from "express";

const app = express();

app.use(express.json());
app.get("/openapi.json", (_req, res) => res.json(openapi));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi, { swaggerOptions: { validatorUrl: null } }));

app.get("/api/v1/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/v1", authenticate);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/posts", postRoutes);
app.use("/api/v1/comments", commentRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
