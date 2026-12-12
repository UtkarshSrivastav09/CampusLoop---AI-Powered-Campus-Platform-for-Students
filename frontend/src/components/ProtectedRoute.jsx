import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

/**
 * Guards private pages. While the session cookie is still being checked
 * (authChecked=false) it shows a loading state instead of flashing the
 * login page; once checked, logged-out users are sent to /login.
 */
const ProtectedRoute = ({ children }) => {
  const { userData, authChecked } = useSelector((state) => state.user);
  const location = useLocation();

  if (!authChecked) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-gray-500 dark:text-gray-400">
        Checking your session…
      </div>
    );
  }

  if (!userData) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
};

export default ProtectedRoute;
