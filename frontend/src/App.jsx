
import React, { Suspense, lazy, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import SignUp from "./pages/SignUp";

import { Toaster } from "react-hot-toast";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./components/NotFound";
import Footer from "./components/Footer";
import LostAndFound from "./pages/LostAndFound";
import { getCurrentuser } from "./servers/api";
import { useDispatch, useSelector } from "react-redux";
import StudyHome from "./pages/StudyHome";
import Contact from "./pages/Contact";
import About from "./pages/About";
// Heavy pages are lazy-loaded so the homepage doesn't download/parse
// Mermaid, Recharts, emoji-picker, interview videos, etc. up front.
const Notes = lazy(() => import("./pages/Notes"));
const Chat = lazy(() => import("./pages/Chat"));
const AiInterviewHome = lazy(() => import("./pages/AiInterviewPages/AiInterviewHome"));
const InterviewPage = lazy(() => import("./pages/AiInterviewPages/InterviewPage"));
const InterviewHistory = lazy(() => import("./pages/AiInterviewPages/InterviewHistory"));
const InterviewReport = lazy(() => import("./pages/AiInterviewPages/InterviewReport"));
import AddItemForm from "./pages/AddItemForm";
import History from "./pages/History";
import FloatingActions from "./components/FloatingActions";
import ItemDetailPage from "./pages/itemDetailPage";
import ClaimItemForm from "./pages/ClaimItemForm";
import ClaimRequestPages from "./pages/ClaimRequestPages";
import MyClaim from "./pages/MyClaim";
import Jobs from "./pages/Jobs";
import AddJob from "./pages/AddJob";
import Profile from "./pages/Profile";
import { useTheme } from "./context/ThemeContext";
import { io } from "socket.io-client";
import { serverUrl } from "./main";
import { setOnlineUsers } from "./redux/messageSlice";
import { SocketContext } from "./context/SocketContext";
import SellLostAndFoundPostedItem from "./pages/SellLostAndFoundPostedItem";


const App = () => {
  const dispatch = useDispatch();
  const {userData, authChecked} = useSelector((state)=>state.user)
  const { isDark } = useTheme()
  const [socket, setSocket] = useState(null);
  
  useEffect(() => {
    getCurrentuser(dispatch);
  }, [dispatch]);




  useEffect(() => {
    if (!userData?._id) return; // don't connect until we have a userId

    // The server derives the user from the verified JWT cookie
    // (withCredentials sends it on the handshake) — no userId query needed.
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
      socketio.disconnect(); // cleanup
      setSocket(null);
    };
  }, [userData?._id, dispatch]);

  return (
   
      <SocketContext.Provider value={userData?._id ? socket : null}>
      <div className={`min-h-screen ${isDark ? "bg-[radial-gradient(ellipse_at_top_left,_rgba(168,85,247,0.22),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(236,72,153,0.16),_transparent_45%),linear-gradient(180deg,#0E021D_0%,#16062E_55%,#0E021D_100%)] text-white" : "bg-[radial-gradient(ellipse_at_top_left,_rgba(236,72,153,0.08),_transparent_45%),linear-gradient(180deg,#FDF7FF_0%,#FAF5FF_100%)] text-[#1E0B36]"} transition-colors duration-300`}>
        <Toaster position="top-center" reverseOrder={false} />

        <Navbar />

      <Suspense
        fallback={
          <div className={`min-h-[60vh] flex items-center justify-center text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>
            Loading…
          </div>
        }
      >
      <Routes>
        <Route path="/" element={<Home />} />

        {/* AUTH ROUTES (redirect home when already signed in) */}
        <Route
          path="/register"
          element={
            !authChecked ? (
              <div className="flex min-h-[50vh] items-center justify-center text-sm opacity-60">Loading…</div>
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
              <div className="flex min-h-[50vh] items-center justify-center text-sm opacity-60">Loading…</div>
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
        <Route path="/item/claim-request" element={<ProtectedRoute><ClaimRequestPages/></ProtectedRoute>} />
        <Route path="/item/myclaim" element={<ProtectedRoute><MyClaim/></ProtectedRoute>} />
        <Route path="/jobs" element={<Jobs/>} />
        <Route path="/jobs/add" element={<ProtectedRoute><AddJob/></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile/></ProtectedRoute>} />
        <Route path="/all-lost-found-items" element={<ProtectedRoute><SellLostAndFoundPostedItem/></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><Chat/></ProtectedRoute>} />
        <Route path="/chat/:userId" element={<ProtectedRoute><Chat/></ProtectedRoute>} />
        <Route path="/ai-interview" element={<AiInterviewHome/>} />
        <Route path="/ai-interview/start" element={<ProtectedRoute><InterviewPage/></ProtectedRoute>} />
        <Route path="/ai-interview/history" element={<ProtectedRoute><InterviewHistory/></ProtectedRoute>} />
        <Route path="/ai-interview/report/:interviewId" element={<ProtectedRoute><InterviewReport/></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />

       
      </Routes>
      </Suspense>
 <FloatingActions />
        <Footer />
      </div>
      </SocketContext.Provider>
   
  )
};

export default App;
