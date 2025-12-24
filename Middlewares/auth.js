import jwt from "jsonwebtoken";
import errorhandler from "../Utils/errorhandler.js";
import { catchAsyncError } from "./catchAsyncError.js";

export const isAuthenticated = catchAsyncError(async (req, res, next) => {
    const authHeader = req.headers.authorization;
  
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(new errorhandler("Unauthorized. Token missing.", 401));
    }
  
    const token = authHeader.split(" ")[1];
  
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; // { userId }
      next();
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return next(new errorhandler("Access token expired", 401));
      }
  
      return next(new errorhandler("Invalid access token", 401));
    }
  });
  
