import React, { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { io } from "socket.io-client";
import Home from "./pages/Home";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import FloatingActions from "./components/FloatingActions";
import Preloader from "./components/Preloader";
import { getCurrentuser } from "./servers/api";
import { useTheme } from "./context/ThemeContext";
import { serverUrl } from "./main";
import { setOnlineUsers } from "./redux/messageSlice";
import { SocketContext } from "./context/SocketContext";

// Lazy-load every secondary route so the initial Home bundle stays tiny and opens fast.
const SignUp = lazy(() => import("./pages/SignUp"));
const Login = lazy(() => import("./pages/Login"));
const NotFound = lazy(() => import("./components/NotFound"));
const LostAndFound = lazy(() => import("./pages/LostAndFound"));
const StudyHome = lazy(() => import("./pages/StudyHome"));
const Contact = lazy(() => import("./pages/Contact"));
const About = lazy(() => import("./pages/About"));
const Notes = lazy(() => import("./pages/Notes"));
const Chat = lazy(() => import("./pages/Chat"));
const AiInterviewHome = lazy(() => import("./pages/AiInterviewPages/AiInterviewHome"));
const InterviewPage = lazy(() => import("./pages/AiInterviewPages/InterviewPage"));
const InterviewHistory = lazy(() => import("./pages/AiInterviewPages/InterviewHistory"));
const InterviewReport = lazy(() => import("./pages/AiInterviewPages/InterviewReport"));
const AddItemForm = lazy(() => import("./pages/AddItemForm"));
const History = lazy(() => import("./pages/History"));
const ItemDetailPage = lazy(() => import("./pages/itemDetailPage"));
const ClaimItemForm = lazy(() => import("./pages/ClaimItemForm"));
const ClaimRequestPages = lazy(() => import("./pages/ClaimRequestPages"));
const MyClaim = lazy(() => import("./pages/MyClaim"));
const Jobs = lazy(() => import("./pages/Jobs"));
const AddJob = lazy(() => import("./pages/AddJob"));
const Profile = lazy(() => import("./pages/Profile"));
const SellLostAndFoundPostedItem = lazy(() => import("./pages/SellLostAndFoundPostedItem"));

const RouteLoader = ({ isDark }) => (
  <div
    className={`min-h-[60vh] flex flex-col items-center justify-center gap-3 ${
      isDark ? "text-purple-200" : "text-[#4C1D95]"
    }`}
  >
    <div className="h-9 w-9 rounded-full border-2 border-fuchsia-500/25 border-t-[#EC4899] animate-spin" />
    <span className="text-xs font-semibold tracking-wide opacity-80">Loading…</span>
  </div>
);

const App = () => {
  const dispatch = useDispatch();
  const { userData, authChecked } = useSelector((state) => state.user);
  const { isDark } = useTheme();
  const [socket, setSocket] = useState(null);
  const [showPreloader, setShowPreloader] = useState(true);

  const handlePreloaderDone = useCallback(() => {
    setShowPreloader(false);
  }, []);

  useEffect(() => {
    // Warm up Render backend immediately while the 5s preloader runs
    fetch(`${serverUrl}/health`, { mode: "cors" }).catch(() => {});
    getCurrentuser(dispatch);
  }, [dispatch]);

  // Lock body scrolling while the 5-second preloader is active
  useEffect(() => {
    if (!showPreloader) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showPreloader]);

  useEffect(() => {
    if (!userData?._id) return undefined;

    const socketio = io(serverUrl, {
      withCredentials: true,
    });

    socketio.on("connect", () => {
      setSocket(socketio);
    });

    socketio.on("getOnlineUsers", (users) => {
      dispatch(setOnlineUsers(users));
    });

    return () => {
      socketio.disconnect();
      setSocket(null);
    };
  }, [userData?._id, dispatch]);

  return (
    <SocketContext.Provider value={userData?._id ? socket : null}>
      {showPreloader && <Preloader onComplete={handlePreloaderDone} />}

      <div
        className={`min-h-screen overflow-x-hidden ${
          isDark
            ? "bg-[radial-gradient(ellipse_at_top_left,_rgba(168,85,247,0.22),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(236,72,153,0.16),_transparent_45%),linear-gradient(180deg,#0E021D_0%,#16062E_55%,#0E021D_100%)] text-white"
            : "bg-[radial-gradient(ellipse_at_top_left,_rgba(236,72,153,0.08),_transparent_45%),linear-gradient(180deg,#FDF7FF_0%,#FAF5FF_100%)] text-[#1E0B36]"
        } transition-colors duration-300`}
      >
        <Toaster position="top-center" reverseOrder={false} />

        <Navbar />

        <Suspense fallback={<RouteLoader isDark={isDark} />}>
          <Routes>
            <Route path="/" element={<Home />} />

            {/* AUTH ROUTES (redirect home when already signed in) */}
            <Route
              path="/register"
              element={
                !authChecked ? (
                  <RouteLoader isDark={isDark} />
                ) : userData ? (
                  <Navigate to="/" />
                ) : (
                  <SignUp />
                )
              }
            />
            <Route
              path="/login"
              element={
                !authChecked ? (
                  <RouteLoader isDark={isDark} />
                ) : userData ? (
                  <Navigate to="/" />
                ) : (
                  <Login />
                )
              }
            />

            <Route path="/lost-found" element={<LostAndFound />} />
            <Route path="/study-material" element={<StudyHome />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<About />} />
            <Route path="/note" element={<ProtectedRoute><Notes /></ProtectedRoute>} />
            <Route path="/notes/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
            <Route path="/lost-found/add" element={<ProtectedRoute><AddItemForm /></ProtectedRoute>} />
            <Route path="/item/:id" element={<ItemDetailPage />} />
            <Route path="/claim-item/:id" element={<ProtectedRoute><ClaimItemForm /></ProtectedRoute>} />
            <Route path="/item/claim-request" element={<ProtectedRoute><ClaimRequestPages /></ProtectedRoute>} />
            <Route path="/item/myclaim" element={<ProtectedRoute><MyClaim /></ProtectedRoute>} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/add" element={<ProtectedRoute><AddJob /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/all-lost-found-items" element={<ProtectedRoute><SellLostAndFoundPostedItem /></ProtectedRoute>} />
            <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
            <Route path="/chat/:userId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
            <Route path="/ai-interview" element={<AiInterviewHome />} />
            <Route path="/ai-interview/start" element={<ProtectedRoute><InterviewPage /></ProtectedRoute>} />
            <Route path="/ai-interview/history" element={<ProtectedRoute><InterviewHistory /></ProtectedRoute>} />
            <Route path="/ai-interview/report/:interviewId" element={<ProtectedRoute><InterviewReport /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>

        <FloatingActions />
        <Footer />
      </div>
    </SocketContext.Provider>
  );
};

export default App;
