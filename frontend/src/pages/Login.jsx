import React, { useState } from "react"
import { FaEye, FaEyeSlash } from "react-icons/fa"
import { useNavigate } from "react-router-dom"
import { signInWithPopup } from "firebase/auth"
import { Mail, Lock } from "lucide-react"
import { auth, provider } from "../utils/firebase"
import toast from "react-hot-toast"
import axios from "axios"
import { serverUrl } from "../main"
import { useDispatch } from "react-redux"
import { setUserData } from "../redux/userSlice"
import { useTheme } from "../context/ThemeContext"
import AuthLayout, { GoogleIcon } from "../components/AuthLayout"

const GOOGLE_ERROR_MESSAGES = {
  "auth/popup-blocked":
    "Google popup was blocked by the browser. Allow popups for this site and try again.",
  "auth/unauthorized-domain":
    "This domain is not authorized in Firebase. Add it in Firebase Console → Authentication → Settings → Authorized domains.",
  "auth/operation-not-allowed":
    "Google sign-in is not enabled. Enable it in Firebase Console → Authentication → Sign-in method → Google.",
  "auth/api-key-not-valid":
    "Firebase config mismatch. Check VITE_API_KEY / VITE_FIREBASE_* in frontend/.env belong to the same project.",
  "auth/network-request-failed":
    "Network error while connecting to Google. Check your internet and try again.",
  "auth/account-exists-with-different-credential":
    "An account already exists with this email. Please login with email/password first.",
};

const getGoogleErrorMessage = (error) => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (GOOGLE_ERROR_MESSAGES[error?.code])
    return GOOGLE_ERROR_MESSAGES[error.code];
  if (error?.code === "auth/popup-closed-by-user" || error?.code === "auth/cancelled-popup-request")
    return "Google sign-in cancelled.";
  return error?.message || "Google login failed. Please try again.";
};

const Login = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { isDark } = useTheme()

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  /* ---------- LOGIN ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await axios.post(
        `${serverUrl}/api/user/login`,
        formData,
        { withCredentials: true }
      )
      dispatch(setUserData(res.data.user))
      toast.success("Login successful 🎉")
      navigate("/")
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed")
    } finally {
      setLoading(false)
    }
  }

  /* ---------- GOOGLE ---------- */
  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true)
      const response = await signInWithPopup(auth, provider)
      const { user } = response
      // Send the Firebase ID token — the backend verifies it with
      // firebase-admin and never trusts a plain client-sent email.
      const idToken = await user.getIdToken()

      const res = await axios.post(
        `${serverUrl}/api/user/google-login`,
        {
          idToken,
          phone: "",
        },
        { withCredentials: true }
      )
      dispatch(setUserData(res.data.user))
      toast.success("Google login successful 🎉")
      navigate("/")
    } catch (error) {
      console.error("Google login failed:", error)
      toast.error(getGoogleErrorMessage(error))
    } finally {
      setGoogleLoading(false)
    }
  }

  /* ---------- THEME COLORS ---------- */
  const labelColor = isDark ? "text-fuchsia-200" : "text-[#3B0764]"

  const inputClass = (extra = "pr-4") =>
    `w-full pl-11 ${extra} py-3 rounded-xl border transition-all duration-200 outline-none focus:ring-4 focus:ring-[#EC4899]/15 focus:border-[#EC4899] ${
    isDark
      ? "bg-[#190730]/70 border-fuchsia-800/70 text-white placeholder:text-slate-500 hover:border-slate-600"
      : "bg-[#FAF5FF] border-fuchsia-200 text-[#190730] placeholder:text-purple-300 hover:border-fuchsia-200"
  }`

  const iconClass = `absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none ${
    isDark ? "text-slate-500" : "text-purple-300"
  }`

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to CampusLoop"
      panelTitle="Everything campus life. One loop."
      panelText="Recover lost belongings, trade with classmates, generate smart notes, and prepare for interviews with AI — all in one place."
      switchText="Don’t have an account?"
      switchLabel="Sign Up"
      switchTo="/register"
    >
      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {/* EMAIL */}
        <div>
          <label className={`text-sm font-semibold mb-2 block ${labelColor}`}>
            Email
          </label>
          <div className="relative">
            <Mail className={`w-4.5 h-4.5 ${iconClass}`} />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@email.com"
              className={inputClass()}
            />
          </div>
        </div>

        {/* PASSWORD */}
        <div>
          <label className={`text-sm font-semibold mb-2 block ${labelColor}`}>
            Password
          </label>
          <div className="relative">
            <Lock className={`w-4.5 h-4.5 ${iconClass}`} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className={inputClass("pr-12")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={`absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer hover:scale-110 hover:text-[#EC4899] transition ${
                isDark ? "text-purple-300" : "text-slate-500"
              }`}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
        </div>

        {/* LOGIN */}
        <button
          type="submit"
          disabled={loading}
          className="w-full cursor-pointer bg-linear-to-r from-[#9333EA] to-[#EC4899] hover:from-[#9333EA] hover:to-[#9333EA] hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#EC4899]/35 active:scale-[0.99] active:translate-y-0 text-white font-semibold py-3 rounded-xl shadow-lg shadow-[#EC4899]/25 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:pointer-events-none"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {/* DIVIDER */}
      <div className="flex items-center my-6">
        <div className={`flex-1 border-t ${isDark ? "border-[#240B47]" : "border-fuchsia-200"}`}></div>
        <span className={`px-3 text-xs tracking-wide whitespace-nowrap ${isDark ? "text-slate-500" : "text-purple-300"}`}>
          OR CONTINUE WITH
        </span>
        <div className={`flex-1 border-t ${isDark ? "border-[#240B47]" : "border-fuchsia-200"}`}></div>
      </div>

      {/* GOOGLE */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading || googleLoading}
        className="w-full cursor-pointer py-3 rounded-xl flex items-center justify-center gap-3 bg-white text-[#3B0764] font-medium border border-fuchsia-200 shadow-sm hover:bg-[#FAF5FF] hover:shadow-md hover:border-pink-400 hover:-translate-y-0.5 active:scale-[0.99] active:translate-y-0 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:pointer-events-none"
      >
        <GoogleIcon />
        {googleLoading ? "Connecting..." : "Continue with Google"}
      </button>
    </AuthLayout>
  )
}

export default Login
