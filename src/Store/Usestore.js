import { create } from "zustand";

// Apply theme to the entire application
const applyTheme = (darkMode) => {
  document.documentElement.classList.toggle("dark", darkMode);

  localStorage.setItem("darkMode", JSON.stringify(darkMode));
};

const savedTheme = localStorage.getItem("darkMode");

const initialDarkMode =
  savedTheme !== null ? JSON.parse(savedTheme) : false;

// Apply saved theme when application loads
applyTheme(initialDarkMode);

export const useStore = create((set) => ({
  // Dark Mode
  darkMode: initialDarkMode,

  toggleDarkMode: () =>
    set((state) => {
      const newMode = !state.darkMode;

      applyTheme(newMode);

      return {
        darkMode: newMode,
      };
    }),

  // User Role
  role: "admin",

  setRole: (role) => set({ role }),

  // Search Filters
  filters: {
    search: "",
  },

  setFilters: (newFilters) =>
    set((state) => ({
      filters: {
        ...state.filters,
        ...newFilters,
      },
    })),
}));