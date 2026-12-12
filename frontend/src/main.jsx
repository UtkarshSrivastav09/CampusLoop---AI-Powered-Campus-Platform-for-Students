import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import store from "./redux/store.js";
import { ThemeProvider } from "./context/ThemeContext.jsx";

// Single source of truth — identical logic to src/servers/api.js so the
// socket URL and the REST base URL can never drift apart.
export const serverUrl = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://campussync-e49n.onrender.com"
    : "http://localhost:4000")
).replace(/\/$/, "");

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </Provider>
    </BrowserRouter>
  </StrictMode>
);
