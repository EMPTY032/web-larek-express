import { auth } from "../middlewares/auth";
import {
  createUser,
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshTokens,
} from "../controllers/user";
import { Router } from "express";
import { authBodyValidator } from "../middlewares/validations";

const userRouter = Router();

userRouter.post("/auth/login", loginUser);
userRouter.post("/auth/register", authBodyValidator, createUser);
userRouter.get("/auth/token", refreshTokens);
userRouter.get("/auth/logout", logoutUser);
userRouter.get("/auth/user", auth, getCurrentUser);

export default userRouter;
