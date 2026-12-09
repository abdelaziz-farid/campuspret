import express from "express";
import { authRouter } from "./routes/auth";
import { itemsRouter } from "./routes/items";
import { loansRouter } from "./routes/loans";
import { errorHandler } from "./middleware/error";
import { HttpError } from "./errors";

export const app = express();
app.use(express.json());

app.get("/api/v1/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/items", itemsRouter);
app.use("/api/v1", loansRouter);

app.use((_req, _res, next) => next(new HttpError(404, "NOT_FOUND", "Route introuvable")));
app.use(errorHandler);