import User from "./auth.model.js";
import ApiError from "../../common/utils/api.error.js";
import Event from "../Cart/cart.model.js";
import crypto from "crypto";
import { compare } from "bcrypt";
import {
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../common/utils/jwt.utils.js";

// create hash utility
const createHash = () => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");

  return { rawToken, hashedToken };
};

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const hashTheToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// REGISTER A USER
const registerService = async ({ name, email, password, role }) => {
  if (!name || !email || !password)
    throw ApiError.badRequest("Missing name or email or password");

  const existingUser = await User.findOne({ email });

  if (existingUser)
    throw ApiError.conflict("User with this email already exists");

  const { rawToken, hashedToken } = createHash();
  // TODO send raw Token in email

  const user = await User.create({
    name,
    email,
    password,
    role,
    verificationToken: hashedToken,
    verificationTokenExpires: Date.now() + 24 * 60 * 60 * 1000,
  });
  // Only set role if provided and valid

  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.verificationToken;
  delete userObj.verificationTokenExpires;

  return userObj;
};

const loginService = async ({ email, password }) => {
  if (!email || !password) {
    throw ApiError.badRequest("Email or password is missing");
  }

  const user = await User.findOne({ email }).select("+password");

  // since right now email service is not in use hence commented
  // if (!user.isVerified)
  //   throw ApiError.conflict("Please verify email before login");

  if (!user) {
    throw ApiError.notfound("User does not exist");
  }

  const passwordVerified = await user.comparePassword(password);
  if (!passwordVerified)
    throw ApiError.unauthorize("Invalid email or password");

  const accessToken = generateAccessToken({
    id: user._id,
    email: user.email,
  });

  const refreshToken = generateRefreshToken({
    id: user._id,
    email: user.email,
  });

  user.refreshToken = hashTheToken(refreshToken);

  await user.save({ validateBeforeSave: false });

  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.refreshToken;

  return { user: userObj, accessToken, refreshToken };
};

const refreshTokenService = async (token) => {
  if (!token) throw ApiError.unauthorize("Refresh Token Missing");
  const verifiedToken = verifyRefreshToken(token);

  const user = await User.findById(verifiedToken.id).select("+refreshToken");
  if (!user) {
    throw ApiError.unauthorize("User not found");
  }

  if (user.refreshToken !== hashToken(token)) {
    throw ApiError.unauthorize("Invalid Refresh Token");
  }

  // now return new accessToken and refreshToken
  const accessToken = generateAccessToken({
    id: user._id,
    email: user.email,
  });
  const refreshToken = generateRefreshToken({
    id: user._id,
    email: user.email,
  });

  // hash the token before save
  user.refreshToken = hashToken(refreshToken);

  // save it in db before re-running all the check by mongoose
  await user.save({ validateBeforeSave: false });

  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.verificationToken;
  delete userObj.accessToken;

  return { accessToken, refreshToken, userObj };
};

// const logoutService = async (userId) => {
//   const user = await User.findById(userId).select("+refreshToken");
//   if (!user) throw ApiError.unauthorize("User not authenticated");
//   user.refreshToken = null;
//   await user.save({ validateBeforeSave: false });
// };
const logoutService = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

const getMe = async (userId) => {
  const user = await User.findById(userId).select("+services");
  if (!user) throw ApiError.notfound("User not found");

  const userObj = user.toObject();

  return { user: userObj };
};

export {
  registerService,
  loginService,
  logoutService,
  getMe,
  refreshTokenService,
};
