/**
 * Order module — Route definitions for order endpoints.
 * User routes enforce ownership (user accesses own data).
 * Admin routes require ADMIN role.
 */

import { Request, Response, Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware } from "../../middlewares/role.middleware.js";
import {
  createOrderController,
  listOrdersForUserController,
  getOrderByIdController,
  listAllOrdersController,
  getAdminOrderByIdController,
  updateOrderStatusController,
} from "./order.controller.js";
import { config } from "../../config/index.ts";
// @ts-ignore - sslcommerz-lts has no type declarations
import SSLCommerzPayment from "sslcommerz-lts";
import Order from "./order.model.ts";
import PizzaVariety from "../pizza/pizza.model.ts";

const orderRoutes = Router();

const store_id = config.storeId;
const store_passwd = config.storePass;
const is_live = false; //true for live, false for sandbox

const sslcz = new (SSLCommerzPayment as any)(store_id, store_passwd, is_live);

/**
 * POST /api/orders — Place a new order (USER only).
 */
orderRoutes.post("/", authMiddleware, async (req: Request, res: Response) => {
  const body = req.body;
  const orderObject = {
    userId: "65a1b2c3d4e5f6a7b8c9d0e1", // একটি ভ্যালিড MongoDB ObjectId উদাহরণ
    status: "Order Received", // enum: ["Order Received", "In Kitchen", "Sent to Delivery"]
    paymentStatus: "pending", // enum: ["pending", "paid", "failed"]
    totalAmount: 150.5, // Number (min: 0)
    quantity: 2, // Number (min: 1)
    deliveryAddress: {
      street: "12/A, Green Road",
      city: "Dhaka",
      postalCode: "1205",
      phone: "+8801712345678",
    },
    sslcommerzOrderId: "SSLZ_123456789", // Unique String (optional/sparse)
  };
  const pizza = await PizzaVariety.findById(body.pizzaId);
  const createOrder = await Order.create(orderObject);
  const data = {
    total_amount: pizza?.price * 100,
    currency: "BDT",
    tran_id: "REF123", // use unique tran_id for each api call
    success_url: "http://localhost:5000/api/v1/orders/success",
    fail_url: "http://localhost:3030/fail",
    cancel_url: "http://localhost:3030/cancel",
    ipn_url: "http://localhost:3030/ipn",
    shipping_method: "Courier",
    product_name: pizza?.name,
    product_category: "Electronic",
    product_profile: "general",
    cus_name: "Customer Name",
    cus_email: "customer@example.com",
    cus_add1: "Dhaka",
    cus_add2: "Dhaka",
    cus_city: "Dhaka",
    cus_state: "Dhaka",
    cus_postcode: "1000",
    cus_country: "Bangladesh",
    cus_phone: "01711111111",
    cus_fax: "01711111111",
    ship_name: "Customer Name",
    ship_add1: "Dhaka",
    ship_add2: "Dhaka",
    ship_city: "Dhaka",
    ship_state: "Dhaka",
    ship_postcode: 1000,
    ship_country: "Bangladesh",
  };
  console.log("class");
  console.log(await sslcz.init());
  // @ts-ignore - sslcz.init callback return type
  sslcz.init(data).then((apiResponse: any) => {
    // Redirect the user to payment gateway
    let GatewayPageURL = apiResponse.GatewayPageURL;
    if (!createOrder.createdAt) {
      return res.send({
        mssge: "your order not rechived . try again",
      });
    }
    console.log("Redirecting to: ", GatewayPageURL);
    res.send({
      url: GatewayPageURL,
    });
  });
});

orderRoutes.post("/success", async (req, res) => {
  const { val_id } = req.body;
  const velidatePayment = {
    val_id,
  };
  const sslCz = await sslcz.validate(velidatePayment);
  console.log(sslCz);
  res.redirect("http://localhost:3000/success");
});

/**
 * GET /api/orders — View own order history (USER only).
 */
orderRoutes.get("/", authMiddleware, listOrdersForUserController);

/**
 * GET /api/orders/:orderId — Track a specific order (USER + ownership, or ADMIN).
 */
orderRoutes.get("/:orderId", authMiddleware, getOrderByIdController);

/**
 * Admin order routes (ADMIN only).
 */

/**
 * GET /api/admin/orders — View all orders (ADMIN only).
 */
orderRoutes.get(
  "/admin/orders",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  listAllOrdersController,
);

/**
 * GET /api/admin/orders/:orderId — View a specific order (ADMIN only).
 */
orderRoutes.get(
  "/admin/orders/:orderId",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  getAdminOrderByIdController,
);

/**
 * PUT /api/admin/orders/:orderId/status — Update order status (ADMIN only).
 */
orderRoutes.put(
  "/admin/orders/:orderId/status",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  updateOrderStatusController,
);

export default orderRoutes;
