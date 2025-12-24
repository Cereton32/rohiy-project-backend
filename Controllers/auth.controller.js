import User from "../Models/user.js";
import bcrypt from "bcryptjs";
import { generateAccessToken, generateRefreshToken } from "../Utils/jwt.js";
import { catchAsyncError } from "../Middlewares/catchAsyncError.js";
import errorhandler from "../Utils/errorhandler.js";
import jwt from "jsonwebtoken";
export const login = catchAsyncError(async (req, res, next) => {
  const { email, password } = req.body;

  // 1️⃣ Validate input
  if (!email || !password) {
    return next(new errorhandler("Email and password are required", 400));
  }

  // 2️⃣ Check user exists
  const user = await User.findOne({ where: { email } });
  if (!user) {
    return next(new errorhandler("Invalid credentials", 401));
  }

  // 3️⃣ Active / inactive check
  if (!user.isActive) {
    return next(
      new errorhandler(
        "Account is deactivated. Please contact support.",
        403
      )
    );
  }

  // 4️⃣ Password check
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return next(new errorhandler("Invalid credentials", 401));
  }

  // 5️⃣ Generate tokens
  const accessToken = generateAccessToken(user.userId);
  const refreshToken = generateRefreshToken(user.userId);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      userId: user.userId,
      email: user.email,
      accessToken,
      refreshToken,
    },
  });
});



export const register = catchAsyncError(async (req, res, next) => {
  const { email, password } = req.body;

  // 1️⃣ Validate input
  if (!email || !password) {
    return next(new errorhandler("Email and password are required", 400));
  }

  // 2️⃣ Check if user already exists
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    return next(new errorhandler("User already exists", 409));
  }

  // 3️⃣ Create user (password auto-hashed by model hook)
  const user = await User.create({
    email,
    password,
  });

  // 4️⃣ Generate tokens (optional but useful)
  const accessToken = generateAccessToken(user.userId);
  const refreshToken = generateRefreshToken(user.userId);

  res.status(201).json({
    success: true,
    message: "User created successfully",
    data: {
      userId: user.userId,
      email: user.email,
      accessToken,
      refreshToken,
    },
  });
});


export const refreshAccessToken = catchAsyncError(async (req, res, next) => {
  const { refreshToken } = req.body;

  // 1️⃣ Validate input
  if (!refreshToken) {
    return next(new errorhandler("Refresh token is required", 400));
  }

  // 2️⃣ Verify refresh token
  let decoded;
  try {
    decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );
  } catch (err) {
    return next(new errorhandler("Invalid or expired refresh token", 401));
  }

  const { userId } = decoded;

  // 3️⃣ Check user still exists & active
  const user = await User.findByPk(userId);
  if (!user) {
    return next(new errorhandler("User not found", 401));
  }

  if (!user.isActive) {
    return next(
      new errorhandler("Account is deactivated. Please contact support.", 403)
    );
  }

  // 4️⃣ Generate new access token
  const newAccessToken = generateAccessToken(user.userId);

  res.status(200).json({
    success: true,
    message: "Access token refreshed successfully",
    data: {
      accessToken: newAccessToken,
    },
  });
});



export const getAllUsers = catchAsyncError(async (req, res, next) => {
  const users = await User.findAll({
    attributes: ["userId", "email", "isActive", "createdAt", "updatedAt"],
    order: [["createdAt", "DESC"]],
  });

  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

/**
 * 🔑 Admin changes password of ANY user
 */
export const changeUserPassword = catchAsyncError(async (req, res, next) => {
  const { userId } = req.params;
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 6) {
    return next(
      new errorhandler("Password must be at least 6 characters", 400)
    );
  }

  const user = await User.findByPk(userId);
  if (!user) {
    return next(new errorhandler("User not found", 404));
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password updated successfully",
  });
});

/**
 * 🚫 Disable user (set isActive = false)
 */
export const disableUser = catchAsyncError(async (req, res, next) => {
  const { userId } = req.params;

  const user = await User.findByPk(userId);
  if (!user) {
    return next(new errorhandler("User not found", 404));
  }

  user.isActive = false;
  await user.save();

  res.status(200).json({
    success: true,
    message: "User disabled successfully",
  });
});

/**
 * ✅ Enable user (set isActive = true)
 */
export const enableUser = catchAsyncError(async (req, res, next) => {
  const { userId } = req.params;

  const user = await User.findByPk(userId);
  if (!user) {
    return next(new errorhandler("User not found", 404));
  }

  user.isActive = true;
  await user.save();

  res.status(200).json({
    success: true,
    message: "User enabled successfully",
  });
});