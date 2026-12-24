import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./index.css";
import "./App.css";
import "./styles/saas-elevations.css";
import "./styles/auth-animations.css";
import "./styles/polish.css";
import "./styles/assistant.css";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <App />
    </StrictMode>
);
