import { CookieOptions, NextFunction, Request, Response } from "express";
import userModal from "../models/user";
import ms from "ms";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken";
import BadRequestError from "../errors/bad-request-error";
import jwt from "jsonwebtoken";
import NotFoundError from "../errors/not-found-error";
import ConflictError from "../errors/conflict-error";

const MAX_SESSIONS = 5;

export const loginUser = (req: Request, res: Response, next: NextFunction) => {
  const { email, password } = req.body;

  return userModal
    .findUserByCredentials(email, password)
    .then(async (user) => {
      const { accessToken, refreshToken } = generateToken(user._id.toString());

      await userModal.updateOne(
        { _id: user._id },
        {
          $push: {
            tokens: {
              $each: [refreshToken],
              $slice: -MAX_SESSIONS,
            },
          },
        },
      );

      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: ms("7d"),
        path: "/",
      } as CookieOptions);

      res.status(200).json({
        user: {
          email: user.email,
          name: user.name,
        },
        success: true,
        accessToken: accessToken,
      });
    })
    .catch(next);
};

export const createUser = (req: Request, res: Response, next: NextFunction) => {
  const { name, email, password } = req.body;

  bcrypt
    .hash(password, 10)
    .then((hash) =>
      userModal.create({
        name: name,
        email: email,
        password: hash,
        tokens: [],
      }),
    )
    .then(async (user) => {
      const { accessToken, refreshToken } = generateToken(user._id.toString());
      await userModal.updateOne(
        { _id: user._id },
        { $push: { tokens: refreshToken } },
      );

      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: ms("7d"),
        path: "/",
      } as CookieOptions);

      res.status(200).json({
        user: {
          email: user.email,
          name: user.name,
        },
        success: true,
        accessToken: accessToken,
      });
    })
    .catch((err) => {
      if (err instanceof Error && err.message.includes("E11000")) {
        return next(
          new ConflictError("пользователь с таким email уже существует"),
        );
      }

      next(err);
    });
};

export const refreshTokens = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const oldRefreshToken = req.cookies.refreshToken;

    if (!oldRefreshToken) {
      return next(new NotFoundError("Пользователь не найден"));
    }

    let payload: any;

    try {
      payload = jwt.verify(
        oldRefreshToken,
        process.env.JWT_REFRESH_SECRET as string,
      );
    } catch {
      return next(new NotFoundError("Пользователь не найден"));
    }

    const user = await userModal.findOne({
      _id: payload._id,
      tokens: oldRefreshToken,
    });

    if (!user) {
      return next(new NotFoundError("Пользователь не найден"));
    }

    const { accessToken, refreshToken } = generateToken(payload._id.toString());

    await userModal.updateOne(
      { _id: user._id },
      {
        $pull: { tokens: oldRefreshToken },
      },
    );
    await userModal.updateOne(
      { _id: user._id },
      {
        $push: {
          tokens: {
            $each: [refreshToken],
            $slice: -MAX_SESSIONS,
          },
        },
      },
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: ms("7d"),
      path: "/",
    } as CookieOptions);

    res.status(200).json({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
      accessToken: accessToken,
    });
  } catch (err) {
    next(err);
  }
};

export const logoutUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return next(new BadRequestError("Необходима авторизация"));
    }

    const user = await userModal.findOne({ tokens: refreshToken });

    if (!user) {
      return next(new NotFoundError("Пользователь не найден"));
    }

    await userModal.updateOne(
      { _id: user._id },
      { $pull: { tokens: refreshToken } },
    );

    res.clearCookie("refreshToken");

    res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
};

export const getCurrentUser = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = (req.user as { _id: string })._id;

    const user = await userModal.findById({ _id: userId });

    if (!user) {
      return next(new NotFoundError("Пользователь не найден"));
    }

    res.status(200).json({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
    });
  } catch (err) {
    next(err);
  }
};
