import { createContext, useContext, useEffect, useState } from "react";

const TemaContext = createContext(null);
const TEMA_KEY = "pawstore_tema";

export function TemaProvider({ children }) {
  // El valor inicial sale de lo que ya dejó puesto index.html en <html>
  const [oscuro, setOscuro] = useState(() => document.documentElement.classList.contains("dark"));

  // Cada vez que cambia, ponemos o sacamos la clase "dark" en <html> y lo recordamos
  useEffect(() => {
    document.documentElement.classList.toggle("dark", oscuro);
    try {
      localStorage.setItem(TEMA_KEY, oscuro ? "oscuro" : "claro");
    } catch {
      // si el navegador bloquea localStorage, el tema simplemente no se recuerda
    }
  }, [oscuro]);

  const alternarTema = () => setOscuro((anterior) => !anterior);

  return <TemaContext.Provider value={{ oscuro, alternarTema }}>{children}</TemaContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTema() {
  const contexto = useContext(TemaContext);
  if (!contexto) throw new Error("useTema debe usarse dentro de <TemaProvider>");
  return contexto;
}
