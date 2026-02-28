import { NextFunction, Request, Response } from "express";
import productModel from "../models/product";
import { faker } from "@faker-js/faker";
import BadRequestError from "../errors/bad-request-error";

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { total, items } = req.body;

  try {
    const products = await productModel.find({ _id: { $in: items } });

    if (products.length !== items.length) {
      return next(new BadRequestError("Какой то айди не существует в БД"));
    }

    let calculateTotal = 0;
    for (const product of products) {
      if (product.price === null) {
        return next(new BadRequestError("Какой то товар не продается"));
      }

      calculateTotal += product.price as number;
    }

    if (calculateTotal !== total) {
      return next(
        new BadRequestError("Стоимость переданных товаров не ровна total"),
      );
    }

    const orderId = faker.string.uuid();

    res.status(200).json({ id: orderId, total: calculateTotal });
  } catch (err: any) {
    next(err);
  }
};
