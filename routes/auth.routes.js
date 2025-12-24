import express from "express";
import {
  login,
  register,
  refreshAccessToken,
  getAllUsers,
  changeUserPassword,
  disableUser,
  enableUser,
} from "../Controllers/auth.controller.js";
import { isAuthenticated } from "../Middlewares/auth.js";

const authRouter = express.Router();

/**
 * 🔐 AUTH
 */
authRouter.post("/login", login);
authRouter.post("/register", register);
authRouter.post("/refresh-token", refreshAccessToken);

/**
 * 👥 USER MANAGEMENT (PROTECTED)
 */
authRouter.get("/users", isAuthenticated, getAllUsers);
authRouter.patch(
  "/users/:userId/password",
  isAuthenticated,
  changeUserPassword
);
authRouter.patch(
  "/users/:userId/disable",
  isAuthenticated,
  disableUser
);
authRouter.patch(
  "/users/:userId/enable",
  isAuthenticated,
  enableUser
);

export default authRouter;
