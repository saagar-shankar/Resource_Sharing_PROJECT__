import express from "express";
import cookieParser from "cookie-parser";
import authRoute from "./module/auth/auth.routes.js";
import cartRoute from "./module/Cart/cart.routes.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

// auth route mounting
app.use("/api/auth", authRoute);
// cart route
app.use("/api/cart", cartRoute);
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Resource Sharing route running...",
  });
});

export default app;
