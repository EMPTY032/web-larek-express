import { Router } from "express";
import {
  getProducts,
  createProduct,
  uploadFile,
  updateProduct,
  deleteProduct,
} from "../controllers/product";
import {
  productBodyValidator,
  productIdValidator,
  updateProductBodyValidator,
} from "../middlewares/validations";
import fileMiddleware from "../middlewares/file";
import { auth } from "../middlewares/auth";

const productRouter = Router();

productRouter.get("/product", getProducts);
productRouter.post("/product", auth, productBodyValidator, createProduct);
productRouter.delete(
  "/product/:productId",
  auth,
  productIdValidator,
  deleteProduct,
);
productRouter.patch(
  "/product/:productId",
  auth,
  productIdValidator,
  updateProductBodyValidator,
  updateProduct,
);
productRouter.post("/upload", auth, fileMiddleware.single("file"), uploadFile);

export default productRouter;
