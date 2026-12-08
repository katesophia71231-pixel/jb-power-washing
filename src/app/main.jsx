import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { ThemeProvider } from "./providers/ThemeProvider.jsx";

import "../styles/tokens.css";
import "../styles/themes.css";
import "../styles/animations.css";
import "../styles/utilities.css";
import "../styles/global.css";
import "../styles/dashboard.css";
import "../styles/public-pages.css";
import "../styles/auth-pages.css";
import "../styles/dashboard-modules.css";
import "../styles/scrollbars.css";

const SCROLLBAR_VARIANT = "b";
document.documentElement.dataset.scrollbar = SCROLLBAR_VARIANT;

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </BrowserRouter>,
);
