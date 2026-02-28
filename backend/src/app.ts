import express, { NextFunction } from "express";
import cors from "cors";
import mongoose from "mongoose";
import productRouter from "./routes/product";
import path from "path";
import orderRouter from "./routes/order";
import { errorHadler } from "./middlewares/errorHandler";
import NotFoundError from "./errors/not-found-error";
import { errors } from "celebrate";
import { errorLogger, requestLogger } from "./middlewares/logger";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user";
import cron from "node-cron";
import fs from "fs";

const tempDir = path.resolve("temp");

cron.schedule("0 * * * *", () => {
  fs.readdir(tempDir, (err, files) => {
    if (err) return;

    files.forEach((file) => {
      const filePath = path.join(tempDir, file);

      fs.stat(filePath, (err, stat) => {
        if (err) return;

        const now = Date.now();
        const fileAge = now - stat.mtimeMs;

        if (fileAge > 60 * 60 * 1000) {
          fs.unlink(filePath, () => {});
        }
      });
    });
  });
});

const app = express();

dotenv.config();
app.use(cookieParser() as import("express").RequestHandler);
mongoose.connect("mongodb://127.0.0.1:27017/weblarek");

app.use(express.static(path.join(__dirname, "../../frontend/public")));

app.use(express.json());

app.use(cors());

app.use(requestLogger);

app.use(productRouter);
app.use(orderRouter);
app.use(userRouter);

app.use("*", (req, res, next: NextFunction) => {
  next(new NotFoundError("Маршрут не найден"));
});

app.use(errorLogger);

app.use(errors());
app.use(errorHadler);

app.listen(3000, () => {
  console.log("Слушаю порт 3000");
});
