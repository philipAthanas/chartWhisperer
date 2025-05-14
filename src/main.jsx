import React from "react";
import ReactDOM from "react-dom/client";
// import App from "./App.jsx";
import App from "./AppLive.jsx";

import "./App.css";
import "./styles.css";

import { signalIcons } from "@/constants/signalIcons.js"; // ⬅️ Importiere alle Icons
import { preloadIcons } from "@/utils/preloadIcons"; // ⬅️ Preload-Utility importieren

// Preload der Trading-Signale Icons
preloadIcons(Object.values(signalIcons)); // 🚀 Lädt alle SVGs ins RAM

ReactDOM.createRoot(document.getElementById("root")).render(
  <>
    <App />
  </>
);
