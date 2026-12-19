import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Bell,
  Home,
  MapPin,
  GraduationCap,
  MessageCircle,
  Sun,
  Moon,
  Package,
  Briefcase,
  ChevronDown,
  ChevronRight,
  User,
  LogOut,
  ClipboardList,
  FileText,
  History,
  BadgeCheck,
  Sparkles,
  Mic,
} from "lucide-react";
import Logo, { LogoMark } from "./Logo";

import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { serverUrl } from "../main";
import toast from "react-hot-toast";
import { setUserData } from "../redux/userSlice";
import { useTheme } from "../context/ThemeContext";
import { fetchItems } from "../servers/api";

const notifications = [
  {
    id: 1,
    text: "new Lost item",
    icon: MapPin,
    color: "text-rose-400",
    bg: "bg-rose-500/15",
  },
  {
    id: 2,
    text: "New found items",
    icon: Package,
    color: "text-emerald-400",
    bg: "bg-emerald-500/15",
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
  const [currentNot, setCurrentNot] = useState("new Lost item");
  const { itemData } = useSelector((state) => state.item);
  const { userData } = useSelector((state) => state.user);

  /* ---------- LOGOUT ---------- */
  const handleLogout = async () => {
    try {
      await axios.post(
        `${serverUrl}/api/user/logout`,
        {},
        { withCredentials: true }
      );
      dispatch(setUserData(null));
      navigate("/login");
      toast.success("Logout successfully");
    } catch {
      toast.error("Logout failed");
    }
  };

  useEffect(() => {
    fetchItems(dispatch);
  }, [dispatch]);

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
      if (e.key === "Escape") {
        setShowProfile(false);
        setNoti(false);
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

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
    { name: "Jobs", path: "/jobs", icon: Briefcase },
    { name: "Notes", path: "/study-material", icon: GraduationCap },
    { name: "Interview", path: "/ai-interview", icon: Mic },
    { name: "Chat", path: "/chat", icon: MessageCircle },
  ];

  const firstLetter = userData?.name?.charAt(0)?.toUpperCase() || "U";
  const firstName = (userData?.name || "Student").split(" ")[0];

  const myPostCount =
    itemData?.filter((i) => i.postedBy?._id === userData?._id).length || 0;
  const completeness =
    [
      userData?.name,
      userData?.email,
      userData?.phone,
      userData?.ProfileImage,
      userData?.CoverImage,
    ].filter(Boolean).length * 20;

  const profileLinks = [
    {
      to: "/profile",
      icon: User,
      tint: "bg-pink-500/15 text-[#EC4899]",
      label: "My Profile",
      desc: "Photo, phone & details",
    },
    {
      to: "/item/myclaim",
      icon: ClipboardList,
      tint: "bg-emerald-500/15 text-emerald-500",
      label: "My Claims",
      desc: "Items you claimed back",
    },
    {
      to: "/item/claim-request",
      icon: Bell,
      tint: "bg-amber-500/15 text-amber-500",
      label: "Claim Requests",
      desc: "Requests on your posts",
    },
    {
      to: "/jobs",
      icon: Briefcase,
      tint: "bg-purple-500/15 text-purple-400",
      label: "Jobs & Internships",
      desc: "Live openings · 20+ LPA",
    },
    {
      to: "/notes/history",
      icon: FileText,
      tint: "bg-rose-500/15 text-rose-400",
      label: "Notes History",
      desc: "AI notes you generated",
    },
    {
      to: "/ai-interview/history",
      icon: History,
      tint: "bg-fuchsia-500/15 text-fuchsia-400",
      label: "Interview History",
      desc: "Past mock interviews",
    },
  ];

  const iconBtnCls = `w-9 h-9 rounded-xl border flex items-center justify-center transition cursor-pointer ${
    isDark
      ? "bg-[#190730]/80 border-fuchsia-500/25 text-purple-200 hover:border-pink-400/50 hover:text-white"
      : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-100/70"
  }`;

  const dropdownBg = isDark
    ? "bg-[#190730]/95 border-fuchsia-500/25 text-purple-100"
    : "bg-white border-fuchsia-200 text-[#1E0B36]";

  const dropdownHover = isDark ? "hover:bg-[#240B47]" : "hover:bg-fuchsia-50";

  const isNavItemActive = (path) => {
    if (path === "/") return location.pathname === "/";
    if (path === "/study-material") {
      return (
        location.pathname === "/study-material" ||
        location.pathname === "/note" ||
        location.pathname.startsWith("/notes")
      );
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      className={`sticky top-0 z-50 backdrop-blur-xl transition-colors ${
        isDark
          ? "bg-[#0E021D]/85 border-b border-fuchsia-500/20"
          : "bg-white/90 border-b border-fuchsia-200/70"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 h-16">
          {/* LEFT: LOGO */}
          <Link to="/" aria-label="CampusLoop home" className="flex items-center shrink-0">
            <Logo markSize={36} textClassName="text-lg" showTagline={false} />
          </Link>

          {/* CENTER: CLEAN FLOATING PILL NAV */}
          <div
            className={`hidden lg:flex items-center gap-1 p-1 rounded-full border ${
              isDark
                ? "bg-[#190730]/80 border-fuchsia-500/20"
                : "bg-[#FAF5FF] border-fuchsia-200/80"
            }`}
          >
            {navItems.map((item) => {
              const active = isNavItemActive(item.path);
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-medium whitespace-nowrap transition ${
                    active
                      ? "bg-gradient-to-r from-[#9333EA] to-[#EC4899] text-white shadow-sm shadow-pink-500/25"
                      : isDark
                      ? "text-purple-100/80 hover:text-white hover:bg-white/5"
                      : "text-[#4C1D95]/80 hover:text-[#1E0B36] hover:bg-white"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>

          {/* RIGHT: COMPACT ACTION CLUSTER */}
          <div className="flex items-center gap-2 shrink-0">
            {/* THEME TOGGLE */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className={iconBtnCls}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* NOTIFICATIONS */}
            <div className="relative" ref={notiRef}>
              <button
                type="button"
                onClick={() => setNoti(!noti)}
                aria-label="Notifications"
                className={`relative ${iconBtnCls}`}
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#EC4899] rounded-full" />
              </button>

              {noti && (
                <div
                  className={`fixed sm:absolute left-4 right-4 top-20 sm:left-auto sm:right-0 sm:top-12 w-auto sm:w-80 rounded-2xl border shadow-2xl overflow-hidden z-50 max-h-[80vh] flex flex-col ${dropdownBg}`}
                >
                  <div
                    className={`px-4 py-3 border-b font-semibold text-sm ${
                      isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
                    }`}
                  >
                    Notifications
                  </div>

                  <div
                    className={`flex border-b ${
                      isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
                    }`}
                  >
                    {notifications.map((t, index) => {
                      const Icon = t.icon;
                      const isActive = currentNot === t.text;
                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setCurrentNot(t.text)}
                          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-2 transition-colors cursor-pointer ${
                            isActive
                              ? isDark
                                ? "border-b-2 border-[#EC4899] bg-[#EC4899]/10 text-white"
                                : "border-b-2 border-[#EC4899] bg-pink-50 text-[#1E0B36]"
                              : dropdownHover
                          }`}
                        >
                          <div className={`p-1 rounded ${isActive ? t.bg : ""}`}>
                            <Icon
                              className={`w-3.5 h-3.5 ${
                                isActive
                                  ? t.color
                                  : isDark
                                  ? "text-purple-300/70"
                                  : "text-[#4C1D95]/60"
                              }`}
                            />
                          </div>
                          <span className="text-xs font-medium">
                            {t.text.replace("new ", "").replace("New ", "")}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-fuchsia-500/10">
                    {currentNot === "new Lost item" &&
                      (itemData?.filter((i) => i.type === "lost").length > 0 ? (
                        itemData
                          .filter((item) => item.type === "lost")
                          .slice(0, 6)
                          .map((item) => (
                            <Link
                              key={item._id}
                              to={`/item/${item._id}`}
                              onClick={() => setNoti(false)}
                              className={`flex items-center gap-3 px-4 py-3 transition-colors ${dropdownHover}`}
                            >
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-[#EC4899] flex items-center justify-center shrink-0 text-white">
                                <MapPin className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{item.title}</p>
                                <p
                                  className={`text-xs truncate ${
                                    isDark ? "text-purple-300/70" : "text-purple-900/60"
                                  }`}
                                >
                                  {item.location} ·{" "}
                                  {new Date(item.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </Link>
                          ))
                      ) : (
                        <div className="px-4 py-8 text-center text-sm opacity-60">
                          No lost items yet
                        </div>
                      ))}

                    {currentNot === "New found items" &&
                      (itemData?.filter((i) => i.type === "found").length > 0 ? (
                        itemData
                          .filter((item) => item.type === "found")
                          .slice(0, 6)
                          .map((item) => (
                            <Link
                              key={item._id}
                              to={`/item/${item._id}`}
                              onClick={() => setNoti(false)}
                              className={`flex items-center gap-3 px-4 py-3 transition-colors ${dropdownHover}`}
                            >
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#9333EA] to-[#EC4899] flex items-center justify-center shrink-0 text-white">
                                <Package className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{item.title}</p>
                                <p
                                  className={`text-xs truncate ${
                                    isDark ? "text-purple-300/70" : "text-purple-900/60"
                                  }`}
                                >
                                  {item.location} ·{" "}
                                  {new Date(item.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </Link>
                          ))
                      ) : (
                        <div className="px-4 py-8 text-center text-sm opacity-60">
                          No found items yet
                        </div>
                      ))}
                  </div>

                  <div
                    className={`px-4 py-2.5 border-t text-center ${
                      isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setNoti(false);
                        navigate("/lost-found");
                      }}
                      className="text-xs text-[#EC4899] hover:underline font-semibold cursor-pointer"
                    >
                      View all in Lost &amp; Found →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* USER MENU OR AUTH BUTTONS */}
            {userData ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setShowProfile(!showProfile)}
                  aria-haspopup="menu"
                  aria-expanded={showProfile}
                  aria-label="Open profile menu"
                  className={`flex items-center gap-2 rounded-full pl-1 pr-2.5 py-1 border transition cursor-pointer ${
                    isDark
                      ? "bg-[#190730]/80 border-fuchsia-500/25 hover:border-pink-400/50"
                      : "bg-[#FAF5FF] border-fuchsia-200 hover:bg-fuchsia-100/60"
                  }`}
                >
                  <span className="relative shrink-0 rounded-full bg-linear-to-br from-[#9333EA] via-[#EC4899] to-[#FF5A5F] p-[2px]">
                    <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-[#9333EA] text-xs font-bold text-white">
                      {userData.ProfileImage ? (
                        <img
                          loading="lazy"
                          decoding="async"
                          src={userData.ProfileImage}
                          alt={userData.name || "profile"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        firstLetter
                      )}
                    </span>
                    <span className="absolute right-0 bottom-0 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#0E021D]" />
                  </span>

                  <span
                    className={`hidden sm:block max-w-[7rem] truncate text-xs xl:text-sm font-medium ${
                      isDark ? "text-white" : "text-[#1E0B36]"
                    }`}
                  >
                    {firstName}
                  </span>

                  <ChevronDown
                    size={14}
                    className={`shrink-0 transition-transform duration-200 ${
                      showProfile ? "rotate-180" : ""
                    } ${isDark ? "text-purple-200" : "text-[#4C1D95]"}`}
                  />
                </button>

                <AnimatePresence>
                  {showProfile && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: -14, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                      style={{ transformOrigin: "top right" }}
                      className={`absolute right-0 z-50 mt-3 flex max-h-[calc(100dvh-5.25rem)] w-80 max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border shadow-2xl shadow-purple-950/35 backdrop-blur-xl ${dropdownBg}`}
                    >
                      {/* PROFILE CARD HEADER */}
                      <div className="relative shrink-0 overflow-hidden bg-linear-to-br from-[#240B47] via-[#9333EA] to-[#EC4899] px-4 pt-4 pb-3 text-white">
                        <div className="pointer-events-none absolute -top-10 -right-6 h-28 w-28 rounded-full border border-white/20" />
                        <div className="pointer-events-none absolute -right-2 -bottom-8 opacity-20">
                          <LogoMark size={84} />
                        </div>
                        <div className="relative flex items-center gap-3">
                          <span className="relative shrink-0 rounded-full bg-white/25 p-[2px]">
                            <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#9333EA] text-lg font-bold">
                              {userData.ProfileImage ? (
                                <img
                                  loading="lazy"
                                  decoding="async"
                                  src={userData.ProfileImage}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                firstLetter
                              )}
                            </span>
                            <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#9333EA]" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="flex items-center gap-1.5 font-semibold">
                              <span className="truncate">{userData.name || "Student"}</span>
                              <BadgeCheck size={16} className="shrink-0 text-pink-200" />
                            </p>
                            <p className="truncate text-xs text-pink-100/85">{userData.email}</p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium">
                                <Sparkles size={11} /> {completeness}% complete
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${completeness}%` }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="h-full rounded-full bg-linear-to-r from-pink-200 to-amber-200"
                          />
                        </div>
                      </div>

                      {/* QUICK STATS */}
                      <div
                        className={`grid shrink-0 grid-cols-2 border-b ${
                          isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"
                        }`}
                      >
                        {[
                          { value: "20L+", label: "Top packages", to: "/jobs" },
                          { value: myPostCount, label: "My Posts", to: "/all-lost-found-items" },
                        ].map((s) => (
                          <button
                            key={s.label}
                            type="button"
                            onClick={() => {
                              setShowProfile(false);
                              navigate(s.to);
                            }}
                            className={`group px-2 py-2.5 text-center transition cursor-pointer ${dropdownHover}`}
                          >
                            <span className="block text-base font-bold text-[#EC4899] group-hover:scale-105 transition-transform">
                              {s.value}
                            </span>
                            <span className="block text-[11px] opacity-70">{s.label}</span>
                          </button>
                        ))}
                      </div>

                      {/* LINKS */}
                      <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
                        {profileLinks.map((link) => {
                          const Icon = link.icon;
                          return (
                            <Link
                              key={link.to}
                              to={link.to}
                              onClick={() => setShowProfile(false)}
                              className={`group flex items-center gap-3 rounded-xl px-3 py-2 transition ${dropdownHover}`}
                            >
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${link.tint}`}
                              >
                                <Icon size={16} />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium">
                                  {link.label}
                                </span>
                                <span className="block truncate text-[11px] opacity-60">
                                  {link.desc}
                                </span>
                              </span>
                              <ChevronRight
                                size={14}
                                className="opacity-40 group-hover:opacity-90 transition"
                              />
                            </Link>
                          );
                        })}
                      </nav>

                      <button
                        type="button"
                        onClick={() => {
                          setShowProfile(false);
                          handleLogout();
                        }}
                        className="flex w-full shrink-0 items-center gap-3 border-t border-rose-500/20 bg-rose-500/10 px-5 py-3 text-sm font-medium text-rose-400 transition hover:bg-rose-500/20 cursor-pointer"
                      >
                        <LogOut size={16} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-full border transition ${
                    isDark
                      ? "border-fuchsia-500/30 text-purple-100 hover:bg-[#190730]"
                      : "border-fuchsia-200 text-[#4C1D95] hover:bg-fuchsia-50"
                  }`}
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-full bg-linear-to-r from-[#9333EA] via-[#EC4899] to-[#FF5A5F] text-white shadow-md shadow-pink-500/25 hover:opacity-95 transition"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* MOBILE MENU BUTTON */}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle navigation menu"
              className={`lg:hidden ${iconBtnCls}`}
            >
              {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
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
            className={`lg:hidden backdrop-blur-xl overflow-hidden ${
              isDark
                ? "border-t border-fuchsia-500/20 bg-[#0E021D]/95"
                : "border-t border-fuchsia-200/70 bg-white/95"
            }`}
          >
            <div className="px-5 py-4 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isNavItemActive(item.path);
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium border transition ${
                        active
                          ? "bg-gradient-to-r from-[#9333EA] to-[#EC4899] border-transparent text-white"
                          : isDark
                          ? "bg-[#190730] border-fuchsia-500/20 text-purple-100"
                          : "bg-[#FAF5FF] border-fuchsia-200 text-[#4C1D95]"
                      }`}
                    >
                      <Icon size={15} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>

              {userData ? (
                <div className={`pt-3 mt-3 border-t space-y-2 ${isDark ? "border-fuchsia-500/20" : "border-fuchsia-200"}`}>
                  <Link
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 rounded-xl p-2.5 ${
                      isDark ? "bg-[#190730]" : "bg-[#FAF5FF]"
                    }`}
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#9333EA] to-[#EC4899] text-sm font-bold text-white shrink-0">
                      {firstLetter}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold truncate">{userData.name}</span>
                      <span className="block text-xs opacity-60 truncate">{userData.email}</span>
                    </span>
                    <ChevronRight size={16} className="text-[#EC4899]" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-rose-500/10 text-rose-400 text-sm font-medium"
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              ) : (
                <div className="pt-3 mt-3 border-t border-fuchsia-500/20 flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className={`flex-1 py-2 text-center text-sm font-medium rounded-xl border ${
                      isDark
                        ? "border-fuchsia-500/30 text-purple-100"
                        : "border-fuchsia-200 text-[#4C1D95]"
                    }`}
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 py-2 text-center text-sm font-semibold rounded-xl bg-linear-to-r from-[#9333EA] to-[#EC4899] text-white"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
