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
productRouter.post("/product", productBodyValidator, createProduct);
productRouter.delete("/product/:productId", productIdValidator, deleteProduct);
productRouter.patch(
  "/product/:productId",
  productIdValidator,
  updateProductBodyValidator,
  updateProduct,
);
productRouter.post("/upload", fileMiddleware.single("file"), uploadFile);

export default productRouter;
