import express from "express";
import { GoogleLogin, GoogleRegister, login, logout, Register, updateTheme } from "../controllers/auth.contollers.js";
import { isAuth } from "../middlewares/isAuth.js";
import {
  currentUser,
  updateProfile,
  updatePortfolio,
  getPublicStats,
} from "../controllers/curremtUserController.js";
import { upload } from "../middlewares/multer.js";
import { validate } from "../middlewares/validate.js";
import {
  registerSchema,
  loginSchema,
  googleAuthSchema,
  themeSchema,
} from "../validations/schemas.js";

const userRouter = express.Router();

userRouter.post("/google-register", validate(googleAuthSchema), GoogleRegister);
userRouter.post("/google-login", validate(googleAuthSchema), GoogleLogin);
userRouter.post("/register", validate(registerSchema), Register);
userRouter.post("/login", validate(loginSchema), login);
userRouter.post("/logout", logout);

userRouter.get("/stats", getPublicStats);
userRouter.get("/current", isAuth, currentUser);
userRouter.put("/profile", isAuth, upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
]), updateProfile);
userRouter.put("/portfolio", isAuth, updatePortfolio);
userRouter.put("/theme", isAuth, validate(themeSchema), updateTheme);

export default userRouter;
