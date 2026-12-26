import { StrictMode } from "react";

import "@fontsource-variable/manrope";
import { createRoot } from "react-dom/client";

import "@/assets/css/tailwind.css";

import { App } from "@/app/App";

const rootElement = document.getElementById("root");

if (rootElement === null) {
  throw new Error("index.html has no #root element to mount the app in");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
