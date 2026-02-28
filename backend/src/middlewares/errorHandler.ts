import { NextFunction, Request, Response } from "express";

export const errorHadler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if ("statusCode" in err) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  return res.status(500).json({ message: "Ошибка со стороны сервера" });
};
