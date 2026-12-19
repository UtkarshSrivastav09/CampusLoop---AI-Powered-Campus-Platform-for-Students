// src/context/ThemeContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { serverUrl } from "../main";
import { setUserData } from "../redux/userSlice";

const THEME_STORAGE_KEY = "campusloop-theme";
const ThemeContext = createContext();

const getStoredTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  } catch {
    return "dark";
  }
};

export const ThemeProvider = ({ children }) => {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [theme, setTheme] = useState(getStoredTheme);
  const [prevUserTheme, setPrevUserTheme] = useState(userData?.theme || "");

  // Sync from user account when user logs in or fetches profile
  if (
    (userData?.theme === "light" || userData?.theme === "dark") &&
    userData.theme !== prevUserTheme
  ) {
    setPrevUserTheme(userData.theme);
    setTheme(userData.theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, userData.theme);
    } catch {
      // ignore storage errors in private mode
    }
  }

  const isDark = theme === "dark";

  // Apply .dark class and color-scheme to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.style.colorScheme = isDark ? "dark" : "light";
  }, [isDark]);

  // Toggle immediately for all users (guests + signed-in) and persist
  const toggleTheme = async () => {
    const newTheme = isDark ? "light" : "dark";
    setTheme(newTheme);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch {
      // ignore storage errors
    }

    if (!userData) return;

    setPrevUserTheme(newTheme);
    dispatch(setUserData({ ...userData, theme: newTheme }));

    try {
      await axios.put(
        `${serverUrl}/api/user/theme`,
        { theme: newTheme },
        { withCredentials: true }
      );
    } catch {
      // Keep the user's local choice active even if network fails
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);
