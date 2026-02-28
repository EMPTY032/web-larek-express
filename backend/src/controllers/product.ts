import { NextFunction, Request, Response } from "express";
import productModel from "../models/product";
import ConflictError from "../errors/conflict-error";
import BadRequestError from "../errors/bad-request-error";
import path from "path";
import fs from "fs";

export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const product = await productModel.find({});
    res.status(200).json({ items: product, total: product.length });
  } catch (err: any) {
    next(err);
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { description, image, title, category, price } = req.body;

  const fileName = path.basename(image.fileName);

  const tempPath = path.resolve("temp", fileName);
  const finalPath = path.resolve(
    path.join(__dirname, "../../../frontend/public/images"),
    fileName,
  );

  await fs.promises.rename(tempPath, finalPath).catch(() => {
    return next(new BadRequestError("Файл не найден во временной папке"));
  });

  try {
    const product = await productModel.create({
      title,
      image,
      category,
      description,
      price,
    });
    res.status(201).json(product);
  } catch (err: any) {
    if (err instanceof Error && err.message.includes("E11000")) {
      return next(new ConflictError("Товар c таким id уже существует"));
    }

    next(err);
  }
};

export const uploadFile = (req: Request, res: Response, next: NextFunction) => {
  const file = req.file as Express.Multer.File;

  if (!file) {
    return next(new BadRequestError("Файл не загружен"));
  }

  const fileName = `image/${file.filename}`;

  res.status(200).json({
    fileName: fileName,
    originalName: file.originalname,
  });
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { productId } = req.params;
  const { description, image, title, category, price } = req.body;

  try {
    const updateData: any = {};

    if (image && image.fileName) {
      const fileName = path.basename(image.fileName);
      const tempPath = path.resolve(process.cwd(), "temp", fileName);
      const finalPath = path.resolve(
        process.cwd(),
        "../frontend/public/images",
        fileName,
      );

      if (!fs.existsSync(tempPath)) {
        return next(new BadRequestError("Файл не найден во временной папке"));
      }

      await fs.promises.rename(tempPath, finalPath);

      updateData.image = { ...image };
    }

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (price !== undefined) updateData.price = price;

    const updatedProduct = await productModel.findByIdAndUpdate(
      productId,
      updateData,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedProduct) {
      return next(new BadRequestError("Товар не найден"));
    }

    res.status(200).json(updatedProduct);
  } catch (err: any) {
    if (err instanceof Error && err.message.includes("E11000")) {
      return next(new ConflictError("Товар с таким id уже существует"));
    }
    next(err);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { productId } = req.params;

  try {
    const deletedProduct = await productModel.findByIdAndDelete(productId);
    if (!deletedProduct) {
      return next(new BadRequestError("Товар не найден"));
    }

    if (deletedProduct.image?.fileName) {
      const fileName = path.basename(deletedProduct.image.fileName);
      const filePath = path.resolve(
        process.cwd(),
        "../frontend/public/images",
        fileName,
      );
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath).catch(() => {
          console.warn(`Не удалось удалить файл: ${fileName}`);
        });
      }
    }

    res.status(200).json(deletedProduct);
  } catch (err) {
    next(err);
  }
};
