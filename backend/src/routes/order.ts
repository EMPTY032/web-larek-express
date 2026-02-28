import { Router } from "express";
import { createOrder } from "../controllers/order";
import { orderBodyValidator } from "../middlewares/validations";

const orderRouter = Router();

orderRouter.post("/order", orderBodyValidator, createOrder);

export default orderRouter;
