import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./styles/skeleton.css";
import "./i18n.js";
import App from "./App.jsx";
import { initializeTheme } from "./styles/theme.js";

// Initialize global theme BEFORE rendering to avoid flash
initializeTheme();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
