import { createContext, useContext, useState, ReactNode } from "react";

interface FavoritesContextValue {
  favoritos: string[];
  toggleFavorito: (instrutorId: string) => void;
  isFavorito: (instrutorId: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(
  undefined
);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoritos, setFavoritos] = useState<string[]>([]);

  const toggleFavorito = (instrutorId: string) => {
    setFavoritos((prev) =>
      prev.includes(instrutorId)
        ? prev.filter((id) => id !== instrutorId)
        : [...prev, instrutorId]
    );
  };

  const isFavorito = (instrutorId: string) => {
    return favoritos.includes(instrutorId);
  };

  return (
    <FavoritesContext.Provider value={{ favoritos, toggleFavorito, isFavorito }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites must be used within FavoritesProvider");
  }
  return context;
}

