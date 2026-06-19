import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Silenciador de rejeições benignas de WebSocket do Vite no ambiente de preview
if (typeof window !== "undefined") {
  const isViteWSWarning = (text: string) => {
    const t = text.toLowerCase();
    return (
      t.includes("websocket") || 
      t.includes("vite") || 
      t.includes("hmr") || 
      t.includes("closed without opened") ||
      t.includes("connection failed")
    );
  };

  // Escuta no modo de captura para interceptar ANTES de qualquer outro listener da plataforma
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason?.message || String(event.reason || "");
    if (isViteWSWarning(reason)) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    }
  }, true);

  window.addEventListener("error", (event) => {
    const msg = event.message || "";
    if (isViteWSWarning(msg)) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    }
  }, true);

  // Sobrescreve as propriedades on* directas para reforçar a barreira de supressão
  const originalOnUnhandled = window.onunhandledrejection;
  window.onunhandledrejection = function (event) {
    const reason = event.reason?.message || String(event.reason || "");
    if (isViteWSWarning(reason)) {
      event.preventDefault();
      return true;
    }
    if (originalOnUnhandled) {
      return originalOnUnhandled.call(window, event);
    }
  };

  const originalOnError = window.onerror;
  window.onerror = function (message, source, lineno, colno, error) {
    const msg = String(message || "");
    if (isViteWSWarning(msg)) {
      return true; // Impede propagação e tratamento padrão do navegador
    }
    if (originalOnError) {
      return originalOnError.call(window, message, source, lineno, colno, error);
    }
  };

  // Também intercepta chamadas diretas de console.error/warn para manter o console limpo
  const originalWarn = console.warn;
  console.warn = function (...args) {
    const msg = args.join(" ");
    if (isViteWSWarning(msg)) {
      return;
    }
    originalWarn.apply(console, args);
  };

  const originalError = console.error;
  console.error = function (...args) {
    const msg = args.join(" ");
    if (isViteWSWarning(msg)) {
      return;
    }
    originalError.apply(console, args);
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
