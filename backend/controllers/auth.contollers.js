import { getToken } from "../config/token.js";
import bcrypt from "bcrypt"
import UserModel from "../models/User.Models.js";
import { verifyFirebaseIdToken } from "../config/firebaseAdmin.js";

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : email;

// Secure+SameSite=None only works over HTTPS (production). On http://localhost
// it prevents the cookie from being set/sent, so users appear logged out.
const authCookieOptions = () => {
  const isProd =
    process.env.NODE_ENV === "production" ||
    process.env.CLIENT_URL?.startsWith("https://");
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

const sendAuthResponse = async (res, user, status, message) => {
  const token = await getToken(user._id);
  res.cookie("token", token, authCookieOptions());
  // Never send the password hash (defense in depth on top of select:false).
  const safeUser =
    user && typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete safeUser.password;
  return res.status(status).json({ message, user: safeUser });
};

// Google sign-in works from both Login and SignUp: find the user, or create
// the account on the fly. (Previously GoogleLogin 404'd for new users and
// GoogleRegister crashed on an undefined `phone` variable.)
const handleGoogleAuth = async (req, res) => {
  try {
    const { phone } = req.body || {};
    // Accept the Firebase ID token from the body or an Authorization header.
    const authHeader = req.headers?.authorization || "";
    const idToken =
      req.body?.idToken ||
      (authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null);

    if (!idToken) {
      return res.status(401).json({ message: "Google sign-in token is required" });
    }

    // Trust ONLY the token verified by Google — never a client-sent email.
    const decoded = await verifyFirebaseIdToken(idToken);
    const email = normalizeEmail(decoded.email);
    const verifiedName = decoded.name || "";

    let user = await UserModel.findOne({ email });
    let status = 200;

    if (!user) {
      status = 201;
      user = await UserModel.create({
        name: verifiedName || email.split("@")[0],
        email,
        phone: phone || "",
      });
    }

    return sendAuthResponse(
      res,
      user,
      status,
      status === 201 ? "Account created successfully" : "Login successful"
    );
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Google login failed:", error.message);
    return res.status(500).json({ message: "Google login failed" });
  }
};

export const GoogleRegister = handleGoogleAuth;
export const GoogleLogin = handleGoogleAuth;


export const Register =async (req,res)=>{

     try {
    const { name, email: rawEmail, phone,password } = req.body;
    const email = normalizeEmail(rawEmail);

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    let user = await UserModel.findOne({ email });

    if (user) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashPassword = await bcrypt.hash(password,10);

    user = await UserModel.create({
      name,
      email,
      phone,
      password : hashPassword
    });

    return sendAuthResponse(res, user, 201, "Account created successfully");

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "register error" });
  }

}



export const login =async (req,res)=>{

     try {
    const { email: rawEmail,password } = req.body;
    const email = normalizeEmail(rawEmail);

    if (!email  || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // password is select:false, so explicitly request it only for this check.
    let user = await UserModel.findOne({ email }).select("+password");

    if (!user) {
      console.log(`Login attempt with non-existent email: ${email}`);
      return res.status(404).json({ message: "User account not found. Please register first" });
    }

    if (!user.password) {
      return res.status(400).json({ message: "Please use Google login for this account" });
    }

    const matchPassword = await bcrypt.compare(password,user.password);

    if(!matchPassword){
        return res.status(401).json({ message: "Incorrect password" });
    }

    return sendAuthResponse(res, user, 200, "login successfully");

  } catch (error) {
    console.log("Login error:", error);
    return res.status(500).json({ message: "login error" });
  }

}

export const logout = async (req, res) => {
  try {
    const { maxAge, ...clearOptions } = authCookieOptions();
    res.clearCookie("token", clearOptions);

    return res.status(200).json({ success: true, message: "Logged out successfully" });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Logout error" });
  }
};



export const updateTheme = async (req, res) => {
  try {
    const userId = req.userId;        // from auth middleware
    const { theme } = req.body;

    // validate
    if (!["light", "dark"].includes(theme)) {
      return res.status(400).json({
        success: false,
        message: "Invalid theme value",
      });
    }

    const user = await UserModel.findByIdAndUpdate(
      userId,
      { theme },
      { returnDocument: "after" }
    ).select("theme");

    return res.json({
      success: true,
      message: "Theme updated",
      theme: user.theme,
    });

  } catch (error) {
    console.error("Theme update error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
