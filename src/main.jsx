import React from "react";
import ReactDOM from "react-dom/client";
import { ThemeProvider } from "./hooks/ThemeProvider";
import "./index.css";

const professional =
  new URLSearchParams(location.search).get("mode") === "recruiter";
const entry = professional ? import("./components/Profile") : import("./App");

entry.then(({ default: Portfolio }) => {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <ThemeProvider>
        <Portfolio />
      </ThemeProvider>
    </React.StrictMode>,
  );
});
