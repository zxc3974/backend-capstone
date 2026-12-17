import categoryRoutes from "./api/v1/routes/categoryRoutes.js";
import { errorHandler, notFound } from "./api/v1/middleware/errorHandler.js";
import express from "express";

const app = express();

app.use(express.json());

app.get("/api/v1/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/v1/categories", categoryRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
