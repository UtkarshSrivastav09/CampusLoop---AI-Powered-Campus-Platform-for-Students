import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const NotFound = () => {
  const { isDark } = useTheme();
  return (
    <div
      className={`flex min-h-[60vh] flex-col items-center justify-center px-6 text-center ${
        isDark ? "text-gray-200" : "text-slate-700"
      }`}
    >
      <p className="text-6xl font-extrabold text-blue-500">404</p>
      <h1 className="mt-3 text-xl font-semibold">This page doesn’t exist</h1>
      <p className="mt-2 max-w-sm text-sm opacity-70">
        The link may be broken, or the page may have moved.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-linear-to-r from-blue-500 to-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:scale-105"
      >
        Back to Home
      </Link>
    </div>
  );
};

export default NotFound;
