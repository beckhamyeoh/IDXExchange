// 9.2 favorites
import { createContext, useContext, useState, useEffect } from 'react';

const FavoritesContext = createContext();
const STORAGE_KEY = 'idx_favorites';

// provider holds the shared favorites state
export function FavoritesProvider({ children }) {
    // lazy init: read LocalStorage once on first render
    const [favorites, setFavorites] = useState(() => {
        try{
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    });

    // persist to localStorage whenever favorites change
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    }, [favorites]);

    const toggleFavorite = (id) => {
        setFavorites((prev) => 
            prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]);
    };

    const isFavorite = (id) => favorites.includes(id);

    return (
        <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
            {children}
        </FavoritesContext.Provider>
    );
}

// the custom hook that components will use to access the favorites state
export function useFavorites() {
    return useContext(FavoritesContext);
}

