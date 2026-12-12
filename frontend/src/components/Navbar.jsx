import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Bell,
  Home,
  MapPin,
  BookOpen,
  GraduationCap,
  MessageCircle,
  Sun,
  Moon, Package, ShoppingBag, AlertCircle, Briefcase,
  ChevronDown, ChevronRight, User, LogOut, ClipboardList, FileText,
  History, Tag, Coins, BadgeCheck, Sparkles
} from "lucide-react";
import Logo, { LogoMark } from "./Logo";

import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { serverUrl } from "../main";
import toast from "react-hot-toast";
import { setUserData } from "../redux/userSlice";
import { useTheme } from "../context/ThemeContext";
import { fetchItems, fetchMarketplaceItems } from "../servers/api";

const notifications = [
  {
    id: 1,
    text: "new Lost item",
    icon: ShoppingBag,
    color: "text-green-500",
    bg: "bg-green-50 dark:bg-green-900/20",
  },
  {
    id: 2,
    text: "New found items",
    icon: Package,
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-900/20",
  },
  {
    id: 3,
    text: "New Books",
    icon: AlertCircle,
    color: "text-orange-500",
    bg: "bg-orange-50 dark:bg-orange-900/20",
  },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const { isDark, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const profileRef = useRef(null);
  const notiRef = useRef(null);
  const [noti, setNoti] = useState(false);
  const [currentNot, setCurrentNoti] = useState("new Lost item");
  const { items } = useSelector((state) => state.marketplace)
  const { itemData } = useSelector((state) => state.item)
  const { userData } = useSelector((state) => state.user);

  /* ---------- LOGOUT ---------- */
  const handleLogout = async () => {
    try {
      await axios.post(
        `${serverUrl}/api/user/logout`,
        {},
        { withCredentials: true },
      );
      dispatch(setUserData(null));
      navigate("/login");
      toast.success("Logout successfully");
    } catch {
      toast.error("Logout failed");
    }
  };

    useEffect(() => {
      fetchMarketplaceItems(dispatch)
    }, [dispatch])
  

 useEffect(() => {
    fetchItems(dispatch)
  }, [dispatch])

  /* ---------- CLOSE DROPDOWN ---------- */
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
      if (notiRef.current && !notiRef.current.contains(e.target)) {
        setNoti(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") { setShowProfile(false); setNoti(false); }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  /* Close menus whenever the route changes. Adjusting state during
     render (React's recommended pattern for derived state) avoids the
     cascading-render warning from setState inside an effect. */
  const [prevPathname, setPrevPathname] = useState(location.pathname);
  if (prevPathname !== location.pathname) {
    setPrevPathname(location.pathname);
    setShowProfile(false);
    setNoti(false);
    setIsOpen(false);
  }

  const navItems = [
    { name: "Home", path: "/", icon: Home },
    { name: "Lost & Found", path: "/lost-found", icon: MapPin },
    { name: "MarketPlace", path: "/market", icon: BookOpen },
    { name: "AI Notes", path: "/study-material", icon: GraduationCap },
    { name: "AI Interview", path: "/ai-interview", icon: Briefcase },
    { name: "Chat", path: "/chat", icon: MessageCircle },
  ];

  const firstLetter = userData?.name?.charAt(0)?.toUpperCase() || "U";

  /* profile dropdown data */
  const mySellCount = items?.filter((i) => i.seller?._id === userData?._id).length || 0;
  const myPostCount = itemData?.filter((i) => i.postedBy?._id === userData?._id).length || 0;
  const credits = userData?.credits ?? 0;
  const completeness = [userData?.name, userData?.email, userData?.phone, userData?.ProfileImage, userData?.CoverImage]
    .filter(Boolean).length * 20;

  const profileLinks = [
    { to: "/profile", icon: User, tint: "bg-blue-500/15 text-blue-500", label: "My Profile", desc: "Photo, phone & details" },
    { to: "/item/myclaim", icon: ClipboardList, tint: "bg-emerald-500/15 text-emerald-500", label: "My Claims", desc: "Items you claimed back" },
    { to: "/item/claim-request", icon: Bell, tint: "bg-amber-500/15 text-amber-500", label: "Claim Requests", desc: "Requests on your posts" },
    { to: "/all-sell-items", icon: Tag, tint: "bg-violet-500/15 text-violet-500", label: "My Listings", desc: "Your marketplace items" },
    { to: "/notes/history", icon: FileText, tint: "bg-cyan-500/15 text-cyan-500", label: "Notes History", desc: "AI notes you generated" },
    { to: "/ai-interview/history", icon: History, tint: "bg-indigo-500/15 text-indigo-500", label: "Interview History", desc: "Past mock interviews" },
  ];

  /* ---------- THEME COLORS ---------- */
  const iconColor = isDark
    ? "text-gray-300 hover:text-blue-300"
    : "text-gray-600 hover:text-blue-600";

  const hoverBg = isDark ? "hover:bg-white/5" : "hover:bg-slate-100";

  const dropdownBg = isDark
    ? "bg-slate-900/95 border-blue-500/20 text-gray-300"
    : "bg-white border-slate-200 text-slate-700";

  const dropdownHover = isDark ? "hover:bg-slate-800" : "hover:bg-slate-100";

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      className={`sticky top-0 z-50 backdrop-blur-xl transition-colors ${
        isDark
          ? "bg-linear-to-r from-slate-950/95 via-blue-950/95 to-slate-950/95 border-b border-blue-500/30"
          : "bg-linear-to-r from-white/95 via-blue-50/95 to-white/95 border-b border-blue-200/40"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* LOGO */}
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 400, damping: 20 }}>
            <Link to="/" aria-label="CampusLoop home" className="flex items-center">
              <Logo markSize={40} showTagline={false} />
            </Link>
          </motion.div>

          {/* DESKTOP NAV */}
          <div className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`relative group flex items-center gap-2 font-medium transition ${
                    isActive
                      ? isDark
                        ? "text-blue-300"
                        : "text-blue-600"
                      : isDark
                        ? "text-gray-300 hover:text-blue-300"
                        : "text-gray-600 hover:text-blue-600"
                  }`}
                >
                  <Icon size={16} />
                  {item.name}

                  <span
                    className={`absolute left-0 -bottom-1 h-0.5 bg-linear-to-r from-blue-400 to-indigo-500 transition-all ${
                      isActive ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </Link>
              );
            })}
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-2">
            {/* THEME */}
            {userData && (
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-lg ${hoverBg}`}
              >
                {isDark ? (
                  <Sun className={`w-5 h-5 ${iconColor}`} />
                ) : (
                  <Moon className={`w-5 h-5 ${iconColor}`} />
                )}
              </button>
            )}

            {/* NOTIFICATION */}
            <div className="relative" ref={notiRef}>
              <button 
                onClick={() => setNoti(!noti)}
                className={`relative p-2 rounded-lg ${hoverBg}`}
              >
                <Bell className={`w-5 h-5 ${iconColor}`} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
              </button>

          {noti && (
  <div
    className="
      fixed sm:absolute 
      left-4 right-4 top-20 sm:left-auto sm:right-0 sm:top-12
      w-auto sm:w-85 lg:w-95 sm:max-w-md
      rounded-xl border shadow-xl overflow-hidden
      bg-white border-gray-200
      dark:bg-gray-900 dark:border-gray-700
      z-50 max-h-[80vh] overflow-y-auto
    "
  >
    {/* Header */}
    <div className="px-4 py-2.5 border-b border-gray-200 dark:border-gray-700 font-semibold text-gray-800 dark:text-gray-200 text-sm">
      Notifications
    </div>

    {/* Tabs */}
    <div className="flex border-b border-gray-200 dark:border-gray-700">
      {notifications.map((t, index) => {
        const Icon = t.icon;
        const isActive = currentNot === t.text;
        return (
          <button
            key={index}
            onClick={() => setCurrentNoti(t.text)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-2 transition-colors ${
              isActive
                ? "border-b-2 border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                : "hover:bg-gray-50 dark:hover:bg-gray-800"
            }`}
          >
            <div className={`p-1 rounded ${isActive ? t.bg : ""}`}>
              <Icon className={`w-4 h-4 ${isActive ? t.color : "text-gray-500 dark:text-gray-400"}`} />
            </div>
            <span className={`text-xs font-medium ${
              isActive ? "text-gray-900 dark:text-gray-100" : "text-gray-600 dark:text-gray-400"
            }`}>
              {t.text.replace("new ", "").replace("New ", "")}
            </span>
          </button>
        );
      })}
    </div>

    {/* Content */}
    <div className="max-h-80 overflow-y-auto">
      {currentNot === "new Lost item" && (
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {itemData && itemData.length > 0 ? (
            itemData.filter(item => item.type === "lost").map((item) => (
              <Link
                key={item._id}
                to={`/item/${item._id}`}
                onClick={() => setNoti(false)}
                className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-linear-to-br from-green-400 to-green-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {item.location} • {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </Link>
            ))
          ) : (
            <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              No lost items yet
            </div>
          )}
        </div>
      )}

      {currentNot === "New found items" && (
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {itemData && itemData.length > 0 ? (
            itemData.filter(item => item.type === "found").map((item) => (
              <Link
                key={item._id}
                to={`/item/${item._id}`}
                onClick={() => setNoti(false)}
                className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-linear-to-br from-blue-400 to-blue-600 flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {item.location} • {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </Link>
            ))
          ) : (
            <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              No found items yet
            </div>
          )}
        </div>
      )}

      {currentNot === "New Books" && (
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {items && items.length > 0 ? (
            items.map((item) => (
              <Link
                key={item._id}
                to={`/sell/${item._id}`}
                onClick={() => setNoti(false)}
                className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-linear-to-br from-orange-400 to-orange-600 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    ₹{item.price} • {item.category}
                  </p>
                </div>
              </Link>
            ))
          ) : (
            <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              No books available yet
            </div>
          )}
        </div>
      )}
    </div>

    {/* Footer */}
    <div className="px-4 py-2.5 border-t border-gray-200 dark:border-gray-700 text-center">
      <button
        onClick={() => {
          setNoti(false);
          if (currentNot === "new Lost item" || currentNot === "New found items") {
            navigate("/lost-found");
          } else {
            navigate("/market");
          }
        }}
        className="text-sm text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
      >
        View all
      </button>
    </div>
  </div>
)}
            </div>

            {/* USER — interactive profile */}
            {userData ? (
              <div className="relative" ref={profileRef}>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 500, damping: 22 }}
                  onClick={() => setShowProfile(!showProfile)}
                  aria-haspopup="menu"
                  aria-expanded={showProfile}
                  aria-label="Open profile menu"
                  className={`group flex items-center gap-2 rounded-full p-1 pr-1 sm:pr-2.5 transition ${showProfile ? (isDark ? "bg-white/10" : "bg-slate-900/5") : ""} ${hoverBg}`}
                >
                  <span className="relative shrink-0 rounded-full bg-linear-to-br from-cyan-400 via-blue-500 to-violet-500 p-[2px] shadow-lg shadow-blue-500/30">
                    <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white">
                      {userData.ProfileImage ? (
                        <img loading="lazy" decoding="async"
                          src={userData.ProfileImage}
                          alt={userData.name || "profile"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        firstLetter
                      )}
                    </span>
                    <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-slate-950">
                      <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/60" />
                    </span>
                  </span>
                  <span className="hidden max-w-[9rem] text-left leading-tight md:block">
                    <span className={`block truncate text-sm font-semibold ${isDark ? "text-white" : "text-slate-800"}`}>
                      {userData.name || "Student"}
                    </span>
                    <span className={`block truncate text-[11px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      {userData.email}
                    </span>
                  </span>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 transition-transform duration-300 ${showProfile ? "rotate-180" : ""} ${iconColor}`}
                  />
                </motion.button>

                <AnimatePresence>
                  {showProfile && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: -18, x: 24, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, x: 16, scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 380, damping: 28, mass: 0.8 }}
                      style={{ transformOrigin: "top right" }}
                      className={`absolute right-0 z-50 mt-3 flex max-h-[calc(100dvh-5.25rem)] w-80 max-w-[calc(100vw-1.5rem)] origin-top-right flex-col overflow-hidden rounded-2xl border shadow-2xl shadow-blue-950/25 backdrop-blur-xl ${dropdownBg}`}
                    >
                      {/* header */}
                      <div className="relative shrink-0 overflow-hidden bg-linear-to-br from-blue-600 via-indigo-600 to-violet-600 px-4 pt-4 pb-3 text-white">
                        <div className="pointer-events-none absolute -top-10 -right-6 h-28 w-28 rounded-full border border-white/20" />
                        <div className="pointer-events-none absolute -right-2 -bottom-8 opacity-20">
                          <LogoMark size={84} />
                        </div>
                        <div className="relative flex items-center gap-3">
                          <span className="relative shrink-0 rounded-full bg-white/25 p-[2px]">
                            <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-blue-500 text-lg font-bold">
                              {userData.ProfileImage ? (
                                <img loading="lazy" decoding="async" src={userData.ProfileImage} alt="" className="h-full w-full object-cover" />
                              ) : (
                                firstLetter
                              )}
                            </span>
                            <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-blue-600" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="flex items-center gap-1.5 font-semibold">
                              <span className="truncate">{userData.name || "Student"}</span>
                              <BadgeCheck size={16} className="shrink-0 text-cyan-300" />
                            </p>
                            <p className="truncate text-xs text-blue-100/85">{userData.email}</p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium">
                                <Sparkles size={11} /> {completeness}% complete
                              </span>
                              <button
                                onClick={() => { setShowProfile(false); navigate("/pricing"); }}
                                className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-2 py-0.5 text-[11px] font-semibold text-amber-950 transition hover:bg-amber-300"
                              >
                                <Coins size={11} /> {credits} credits
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${completeness}%` }}
                            transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
                            className="h-full rounded-full bg-linear-to-r from-cyan-300 to-emerald-300"
                          />
                        </div>
                      </div>

                      {/* quick stats */}
                      <div className={`grid shrink-0 grid-cols-3 border-b ${isDark ? "border-white/10" : "border-slate-200/80"}`}>
                        {[
                          { value: mySellCount, label: "My listings", to: "/all-sell-items" },
                          { value: myPostCount, label: "Lost/Found", to: "/all-lost-found-items" },
                          { value: credits, label: "Credits", to: "/pricing" },
                        ].map((s) => (
                          <button
                            key={s.label}
                            onClick={() => { setShowProfile(false); navigate(s.to); }}
                            className={`group px-2 py-2.5 text-center transition ${dropdownHover}`}
                          >
                            <span className="block text-base font-bold text-blue-500 group-hover:scale-110 transition-transform">{s.value}</span>
                            <span className="block text-[11px] opacity-70">{s.label}</span>
                          </button>
                        ))}
                      </div>

                      {/* links — scrolls inside the box when the viewport is short */}
                      <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
                        {profileLinks.map((link, i) => {
                          const Icon = link.icon;
                          return (
                            <motion.div
                              key={link.to}
                              initial={{ opacity: 0, x: 36 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ type: "spring", stiffness: 420, damping: 30, delay: 0.05 + i * 0.055 }}
                            >
                              <Link
                                to={link.to}
                                onClick={() => setShowProfile(false)}
                                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${dropdownHover}`}
                              >
                                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-110 group-hover:-rotate-3 ${link.tint}`}>
                                  <Icon size={17} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-medium">{link.label}</span>
                                  <span className="block truncate text-[11px] opacity-60">{link.desc}</span>
                                </span>
                                <ChevronRight size={15} className="-translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-70" />
                              </Link>
                            </motion.div>
                          );
                        })}

                        <button
                          onClick={toggleTheme}
                          className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${dropdownHover}`}
                        >
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-110 ${isDark ? "bg-amber-500/15 text-amber-400" : "bg-indigo-500/15 text-indigo-500"}`}>
                            {isDark ? <Sun size={17} /> : <Moon size={17} />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium">{isDark ? "Light mode" : "Dark mode"}</span>
                            <span className="block text-[11px] opacity-60">Switch the look</span>
                          </span>
                          <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${isDark ? "bg-blue-500" : "bg-slate-300"}`}>
                            <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${isDark ? "left-[18px]" : "left-0.5"}`} />
                          </span>
                        </button>
                      </nav>

                      <button
                        onClick={() => { setShowProfile(false); handleLogout(); }}
                        className="flex w-full shrink-0 items-center gap-3 border-t border-red-500/20 bg-red-500/10 px-5 py-3 text-sm font-medium text-red-500 transition hover:bg-red-500/20"
                      >
                        <LogOut size={16} /> Logout
                        <span className="ml-auto text-[11px] opacity-70">See you soon</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/register"
                className="hidden sm:inline-flex px-4 py-2 text-sm font-medium rounded-lg bg-linear-to-r from-blue-500 to-indigo-600 text-white hover:scale-105 transition"
              >
                Sign Up
              </Link>
            )}

            {/* MOBILE BTN */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`lg:hidden p-2 ${iconColor}`}
            >
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={`lg:hidden backdrop-blur-xl ${
              isDark
                ? "border-t border-blue-500/20 bg-slate-950/95"
                : "border-t border-blue-200/40 bg-white/95"
            }`}
          >
            <div className="px-6 py-4 space-y-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-2 ${
                      isDark
                        ? "text-gray-300 hover:text-blue-300"
                        : "text-gray-600 hover:text-blue-600"
                    }`}
                  >
                    <Icon size={16} />
                    {item.name}
                  </Link>
                );
              })}

              {userData && (
                <>
                  <div className={`pt-3 mt-3 border-t ${isDark ? "border-blue-500/20" : "border-blue-200/40"}`} />

                  {/* mobile profile card */}
                  <Link
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 rounded-2xl p-3 transition ${isDark ? "bg-white/5 hover:bg-white/10" : "bg-blue-50 hover:bg-blue-100/70"}`}
                  >
                    <span className="relative shrink-0 rounded-full bg-linear-to-br from-cyan-400 via-blue-500 to-violet-500 p-[2px]">
                      <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-blue-500 font-bold text-white">
                        {userData.ProfileImage ? (
                          <img loading="lazy" decoding="async" src={userData.ProfileImage} alt="" className="h-full w-full object-cover" />
                        ) : (
                          firstLetter
                        )}
                      </span>
                      <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-slate-950" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`flex items-center gap-1.5 font-semibold ${isDark ? "text-white" : "text-slate-800"}`}>
                        <span className="truncate">{userData.name || "Student"}</span>
                        <BadgeCheck size={15} className="shrink-0 text-blue-500" />
                      </span>
                      <span className={`block truncate text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>{userData.email}</span>
                      <span className="mt-1 flex gap-1.5">
                        <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[11px] font-medium text-blue-500">{completeness}% complete</span>
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-500">{credits} credits</span>
                      </span>
                    </span>
                    <ChevronRight size={17} className="shrink-0 text-blue-500" />
                  </Link>

                  {profileLinks.slice(1).map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.to}
                        to={link.to}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-2 ${
                          isDark
                            ? "text-gray-300 hover:text-blue-300"
                            : "text-gray-600 hover:text-blue-600"
                        }`}
                      >
                        <Icon size={16} />
                        {link.label}
                      </Link>
                    );
                  })}

                  <button
                    onClick={() => { setIsOpen(false); handleLogout(); }}
                    className="flex items-center gap-2 text-red-500 hover:text-red-400"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </>
              )}

              {!userData && (
                <>
                  <div className={`pt-3 mt-3 border-t ${isDark ? "border-blue-500/20" : "border-blue-200/40"}`} />

                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg bg-linear-to-r from-blue-500 to-indigo-600 text-white transition"
                  >
                    Sign Up
                  </Link>

                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className={`w-full inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg border transition ${
                      isDark
                        ? "border-blue-500/30 text-gray-200 hover:bg-slate-800"
                        : "border-blue-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
