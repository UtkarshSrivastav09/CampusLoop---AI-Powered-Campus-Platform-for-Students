
import React, { Suspense, lazy } from "react";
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
import { useEffect } from "react";
import {  getCurrentuser } from "./servers/api";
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
import Pricing from "./pages/Priceing";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import FloatingActions from "./components/FloatingActions";
import ItemDetailPage from "./pages/itemDetailPage";
import ClaimItemForm from "./pages/ClaimItemForm";
import ClaimRequestPages from "./pages/ClaimRequestPages";
import MyClaim from "./pages/MyClaim";
import MarketPlace from "./pages/MarketPlace";
import AddSellItem from "./pages/AddSellItem";
import MarketItemDetailPage from "./pages/MarketItemDetailPage";
import Profile from "./pages/Profile";
import UserSellPost from "./pages/UserSellPost";
import { useTheme } from "./context/ThemeContext";
import { io } from "socket.io-client";
import { serverUrl } from "./main";
import { setOnlineUsers, setSocket } from "./redux/messageSlice";
import SellLostAndFoundPostedItem from "./pages/SellLostAndFoundPostedItem";


const App = () => {
  const dispatch = useDispatch();
  const {userData, authChecked} = useSelector((state)=>state.user)
  const { isDark } = useTheme()
  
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

    dispatch(setSocket(socketio));

    socketio.on("getOnlineUsers", (users) => {
      dispatch(setOnlineUsers(users));
    });

    return () => {
      socketio.disconnect(); // cleanup
      dispatch(setSocket(null));
    };
  }, [userData?._id, dispatch]);

  return (
   
      <div className={`min-h-screen ${isDark ? "bg-linear-to-b from-slate-950 via-blue-950 to-slate-950" : "bg-linear-to-b from-white via-blue-50 to-white"} transition-colors duration-300`}>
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
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/payment-success" element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />
        <Route path="/payment-failed" element={<ProtectedRoute><PaymentFailed /></ProtectedRoute>} />
        <Route path="/lost-found/add" element={<ProtectedRoute><AddItemForm /></ProtectedRoute>} />
        <Route path="/item/:id" element={<ItemDetailPage />} />
        <Route path="/claim-item/:id" element={<ProtectedRoute><ClaimItemForm /></ProtectedRoute>} />
        <Route path="/item/claim-request" element={<ProtectedRoute><ClaimRequestPages/></ProtectedRoute>} />
        <Route path="/item/myclaim" element={<ProtectedRoute><MyClaim/></ProtectedRoute>} />
        <Route path="/market" element={<MarketPlace/>} />
        <Route path="/sell" element={<MarketPlace/>} />
        <Route path="/sell/:id" element={<MarketItemDetailPage/>} />
        <Route path="/sell/add" element={<ProtectedRoute><AddSellItem/></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile/></ProtectedRoute>} />
        <Route path="/all-sell-items" element={<ProtectedRoute><UserSellPost/></ProtectedRoute>} />
        <Route path="/all-lost-found-items" element={<ProtectedRoute><SellLostAndFoundPostedItem/></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><Chat/></ProtectedRoute>} />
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
   
  )
};

export default App;
