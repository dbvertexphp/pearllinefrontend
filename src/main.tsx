import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { API_ORIGIN } from "./lib/api";

// Automatically prefix relative /api and /uploads fetch calls with API_ORIGIN
if (API_ORIGIN && typeof window !== "undefined") {
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === "string" && (input.startsWith("/api") || input.startsWith("/uploads"))) {
      return originalFetch(`${API_ORIGIN}${input}`, init);
    }
    if (input instanceof Request) {
      const url = input.url;
      if (url.startsWith(`${window.location.origin}/api`) || url.startsWith(`${window.location.origin}/uploads`)) {
        const rewritten = url.replace(window.location.origin, API_ORIGIN);
        return originalFetch(new Request(rewritten, input), init);
      }
    }
    return originalFetch(input, init);
  };
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element was not found.");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
