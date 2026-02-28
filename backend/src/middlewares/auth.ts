import UnauthorizedError from "../errors/unauthorized";
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export const auth = (req: any, res: Response, next: NextFunction) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(new UnauthorizedError("Необходима авторизация"));
  }

  const accessToken = authorization.replace("Bearer ", "");

  try {
    const payload = jwt.verify(
      accessToken,
      process.env.JWT_ACCESS_SECRET as string,
    );

    req.user = payload as { _id: string };

    next();
  } catch (err) {
    next(err);
  }
};
