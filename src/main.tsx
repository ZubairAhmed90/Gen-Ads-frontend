import React from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./index.css";
import { queryClient } from "./lib/queryClient";
import { applyTheme, getStoredTheme } from "./lib/theme";

applyTheme(getStoredTheme());

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#1e293b",
            color: "#f1f5f9",
            border: "1px solid #334155",
            borderRadius: "12px",
            fontSize: "14px"
          },
          success: {
            iconTheme: { primary: "#10b981", secondary: "#f1f5f9" }
          },
          error: {
            iconTheme: { primary: "#ef4444", secondary: "#f1f5f9" }
          }
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);
