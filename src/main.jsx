import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { TemaProvider } from "./context/TemaContext";
import { PerfilProvider } from "./context/PerfilContext";
import { CarritoProvider } from "./context/CarritoContext";

// Orden de las "capas": router → tema → sesión → perfiles → carrito → app. ToastContainer muestra los avisos emergentes.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <TemaProvider>
        <AuthProvider>
          <PerfilProvider>
            <CarritoProvider>
              <App />
              <ToastContainer position="top-right" autoClose={3500} />
            </CarritoProvider>
          </PerfilProvider>
        </AuthProvider>
      </TemaProvider>
    </BrowserRouter>
  </StrictMode>
);
